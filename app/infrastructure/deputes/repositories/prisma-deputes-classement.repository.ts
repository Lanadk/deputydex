import "server-only";

import { Prisma } from "@/app/infrastructure/db/generated/prisma";
import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { IDeputesClassementRepository } from "@/app/domains/deputes/repositories/IDeputesClassementRepository";
import { DeputeClassementEntity } from "@/app/domains/deputes/entities/score-classement.entity";
import { fetchScoreThemesRef } from "@/app/infrastructure/deputes/repositories/prisma-score-themes-ref.repository";

// `s` : une ligne de agg_deputes_score ou agg_deputes_score_themes (mêmes
// clés). Le groupe est le groupe principal calculé par la vue.
function selectClassement(source: Prisma.Sql, valeur: Prisma.Sql, where: Prisma.Sql): Prisma.Sql {
    return Prisma.sql`
        SELECT s.acteur_uid       AS uid,
               a.prenom,
               a.nom,
               rap.photo_path,
               rg.code            AS groupe_code,
               rg.libelle         AS groupe_label,
               s.score::int       AS score,
               s.rang::int        AS rang,
               ${valeur}          AS valeur
        FROM ${source} s
        JOIN acteurs a ON a.uid = s.acteur_uid
        LEFT JOIN LATERAL (
            SELECT NULLIF(photo_path, 'null') AS photo_path
            FROM ref_acteurs_photos
            WHERE acteur_uid = s.acteur_uid
            ORDER BY legislature DESC
            LIMIT 1
        ) rap ON true
        LEFT JOIN LATERAL (
            SELECT code, libelle
            FROM ref_groupes
            WHERE groupe_id = s.groupe_uid
              AND groupe_legislature = s.legislature
            LIMIT 1
        ) rg ON true
        WHERE ${where}
    `;
}

export const prismaDeputesClassementRepository: IDeputesClassementRepository = {
    getThemes: fetchScoreThemesRef,

    async getClassementGlobal(legislature: number): Promise<DeputeClassementEntity[]> {
        try {
            return await prisma.$queryRaw<DeputeClassementEntity[]>(
                selectClassement(Prisma.sql`agg_deputes_score`, Prisma.sql`NULL::float8`, Prisma.sql`s.legislature = ${legislature}`)
            );
        } catch (error) {
            throw new Error("Failed to fetch deputes classement", { cause: error });
        }
    },

    async getClassementTheme(legislature: number, theme: string): Promise<DeputeClassementEntity[]> {
        try {
            return await prisma.$queryRaw<DeputeClassementEntity[]>(
                selectClassement(
                    Prisma.sql`agg_deputes_score_themes`,
                    Prisma.sql`s.valeur::float8`,
                    Prisma.sql`s.legislature = ${legislature} AND s.theme = ${theme}`
                )
            );
        } catch (error) {
            throw new Error("Failed to fetch deputes classement on theme", { cause: error });
        }
    },
};
