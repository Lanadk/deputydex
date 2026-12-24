import "server-only";

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { Prisma } from "@/app/infrastructure/db/generated/prisma/client";
import { IAmendementsRepository } from "@/app/domains/amendements/repositories/IAmendementsRepository";
import {
    AmendementsDeputeEntity,
    AmendementsDossierEntity,
    AmendementsGroupeEntity,
    AmendementsTotalEntity,
    CosignatureEntity,
} from "@/app/domains/amendements/entities/amendements.entity";

const ISSUES = Prisma.raw(
    ["nb_deposes", "nb_adoptes", "nb_rejetes", "nb_tombes", "nb_non_soutenus", "nb_retires", "nb_irrecevables", "nb_en_cours", "taux_adoption"]
        .map((colonne) => `v.${colonne}`)
        .join(", ")
);

/** Code du groupe `colonne` sur la législature de la ligne. */
const codeGroupe = (colonne: "groupe_uid" | "cosignataire_groupe_uid") => Prisma.sql`(
    SELECT code FROM ref_groupes
    WHERE groupe_id = ${Prisma.raw(`v.${colonne}`)} AND groupe_legislature = v.legislature
    LIMIT 1
)`;

async function lire<T>(quoi: string, requete: () => Promise<T>): Promise<T> {
    try {
        return await requete();
    } catch (error) {
        throw new Error(`Failed to fetch amendments ${quoi}`, { cause: error });
    }
}

export const prismaAmendementsRepository: IAmendementsRepository = {
    getTotal: (legislature) => lire("totals", async () => {
        const rows = await prisma.$queryRaw<AmendementsTotalEntity[]>`
            SELECT ${ISSUES}, v.nb_par_deputes, v.nb_par_rapporteurs, v.nb_par_gouvernement,
                   v.taux_adoption_deputes, v.taux_adoption_rapporteurs, v.taux_adoption_gouvernement
            FROM agg_assemblee_amendements v
            WHERE v.legislature = ${legislature}
        `;
        return rows[0] ?? null;
    }),

    getGroupes: (legislature) => lire("by group", () => prisma.$queryRaw<AmendementsGroupeEntity[]>`
        SELECT ${ISSUES}, v.groupe_uid, v.en_rapporteur, ${codeGroupe("groupe_uid")} AS groupe_code
        FROM agg_groupes_amendements v
        WHERE v.legislature = ${legislature}
    `),

    getDeputes: (legislature) => lire("by depute", () => prisma.$queryRaw<AmendementsDeputeEntity[]>`
        SELECT ${ISSUES}, v.acteur_uid AS uid, a.prenom, a.nom, v.en_rapporteur, ${codeGroupe("groupe_uid")} AS groupe_code
        FROM agg_deputes_amendements v
        JOIN acteurs a ON a.uid = v.acteur_uid
        WHERE v.legislature = ${legislature}
    `),

    getDossiers: (legislature) => lire("by file", () => prisma.$queryRaw<AmendementsDossierEntity[]>`
        SELECT ${ISSUES}, v.dossier_uid, v.dossier_titre
        FROM agg_assemblee_amendements_dossiers v
        WHERE v.legislature = ${legislature}
    `),

    getCosignatures: (legislature) => lire("co-signatures", () => prisma.$queryRaw<CosignatureEntity[]>`
        SELECT v.nb_amendements, v.part, ${codeGroupe("groupe_uid")} AS groupe_code,
               ${codeGroupe("cosignataire_groupe_uid")} AS cosignataire_code
        FROM agg_groupes_amendements_cosignatures v
        WHERE v.legislature = ${legislature}
    `),
};
