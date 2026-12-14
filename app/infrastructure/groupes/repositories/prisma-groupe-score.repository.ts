import "server-only";

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { IGroupeScoreRepository } from "@/app/domains/groupes/repositories/IGroupeScoreRepository";
import { ScoreGlobalEntity, ScoreThemeEntity } from "@/app/domains/deputes/entities/score-theme.entity";

// Les vues sont indexées par groupe_uid, la fiche par code : ref_groupes fait
// le lien (un code par législature). Colonnes numeric converties en float8 :
// Prisma renverrait sinon des Decimal.
export const prismaGroupeScoreRepository: IGroupeScoreRepository = {
    async getScore(code: string, legislature: number): Promise<ScoreGlobalEntity | null> {
        try {
            const rows = await prisma.$queryRaw<ScoreGlobalEntity[]>`
                SELECT s.score, s.rang, s.effectif
                FROM agg_groupes_score s
                JOIN ref_groupes rg
                    ON rg.groupe_id = s.groupe_uid
                   AND rg.groupe_legislature = s.legislature
                WHERE rg.code = ${code}
                  AND s.legislature = ${legislature}
                LIMIT 1
            `;
            return rows[0] ?? null;
        } catch (error) {
            throw new Error("Failed to fetch groupe score", { cause: error });
        }
    },

    async getScoreThemes(code: string, legislature: number): Promise<ScoreThemeEntity[]> {
        try {
            return await prisma.$queryRaw<ScoreThemeEntity[]>`
                SELECT t.theme,
                       t.libelle,
                       t.description,
                       t.unite,
                       t.poids::float8  AS poids,
                       t.valeur::float8 AS valeur,
                       t.score,
                       t.rang,
                       t.effectif
                FROM agg_groupes_score_themes t
                JOIN ref_groupes rg
                    ON rg.groupe_id = t.groupe_uid
                   AND rg.groupe_legislature = t.legislature
                WHERE rg.code = ${code}
                  AND t.legislature = ${legislature}
            `;
        } catch (error) {
            throw new Error("Failed to fetch groupe score themes", { cause: error });
        }
    },
};
