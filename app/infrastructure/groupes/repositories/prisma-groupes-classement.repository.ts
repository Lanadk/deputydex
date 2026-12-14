import "server-only";

import { Prisma } from "@/app/infrastructure/db/generated/prisma";
import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { IGroupesClassementRepository } from "@/app/domains/groupes/repositories/IGroupesClassementRepository";
import { GroupeClassementEntity } from "@/app/domains/groupes/entities/groupe-classement.entity";
import { fetchScoreThemesRef } from "@/app/infrastructure/deputes/repositories/prisma-score-themes-ref.repository";

// `s` : une ligne de agg_groupes_score ou agg_groupes_score_themes (mêmes
// clés) ; ref_groupes donne le code et le libellé de la fiche.
function selectClassement(source: Prisma.Sql, valeur: Prisma.Sql, where: Prisma.Sql): Prisma.Sql {
    return Prisma.sql`
        SELECT rg.code,
               rg.libelle          AS label,
               s.score::int        AS score,
               s.rang::int         AS rang,
               ${valeur}           AS valeur,
               s.nb_deputes::int   AS nb_deputes
        FROM ${source} s
        JOIN LATERAL (
            SELECT code, libelle
            FROM ref_groupes
            WHERE groupe_id = s.groupe_uid
              AND groupe_legislature = s.legislature
            LIMIT 1
        ) rg ON true
        WHERE ${where}
    `;
}

export const prismaGroupesClassementRepository: IGroupesClassementRepository = {
    getThemes: fetchScoreThemesRef,

    async getClassementGlobal(legislature: number): Promise<GroupeClassementEntity[]> {
        try {
            return await prisma.$queryRaw<GroupeClassementEntity[]>(
                selectClassement(Prisma.sql`agg_groupes_score`, Prisma.sql`NULL::float8`, Prisma.sql`s.legislature = ${legislature}`)
            );
        } catch (error) {
            throw new Error("Failed to fetch groupes classement", { cause: error });
        }
    },

    async getClassementTheme(legislature: number, theme: string): Promise<GroupeClassementEntity[]> {
        try {
            return await prisma.$queryRaw<GroupeClassementEntity[]>(
                selectClassement(
                    Prisma.sql`agg_groupes_score_themes`,
                    Prisma.sql`s.valeur::float8`,
                    Prisma.sql`s.legislature = ${legislature} AND s.theme = ${theme}`
                )
            );
        } catch (error) {
            throw new Error("Failed to fetch groupes classement on theme", { cause: error });
        }
    },
};
