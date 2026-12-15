import "server-only";

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { IDeputeScoreRepository } from "@/app/domains/deputes/repositories/IDeputeScoreRepository";
import { ScoreGlobalEntity, ScoreThemeEntity } from "@/app/domains/deputes/entities/score-theme.entity";

// Colonnes numeric converties en float8 : Prisma renverrait sinon des Decimal.
export const prismaDeputeScoreRepository: IDeputeScoreRepository = {
    async getScore(uid: string, legislature: number): Promise<ScoreGlobalEntity | null> {
        try {
            const rows = await prisma.$queryRaw<ScoreGlobalEntity[]>`
                SELECT s.score, s.rang, s.effectif
                FROM agg_deputes_score s
                WHERE s.acteur_uid = ${uid}
                  AND s.legislature = ${legislature}
            `;
            return rows[0] ?? null;
        } catch (error) {
            throw new Error("Failed to fetch depute score", { cause: error });
        }
    },

    async getScoreThemes(uid: string, legislature: number): Promise<ScoreThemeEntity[]> {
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
                FROM agg_deputes_score_themes t
                WHERE t.acteur_uid = ${uid}
                  AND t.legislature = ${legislature}
            `;
        } catch (error) {
            throw new Error("Failed to fetch depute score themes", { cause: error });
        }
    },

    // Même règle que mv_deputes_score_valeurs (deputydex-data), qui l'exclut du score.
    async aPresideAssemblee(uid: string, legislature: number): Promise<boolean> {
        try {
            const rows = await prisma.$queryRaw<{ preside: boolean }[]>`
                SELECT EXISTS (
                    SELECT 1
                    FROM mandats m
                    WHERE m.acteur_uid = ${uid}
                      AND m.legislature = ${legislature}
                      AND m.type_organe = 'BUREAU'
                      AND m.code_qualite = 'Président'
                ) AS preside
            `;
            return rows[0]?.preside ?? false;
        } catch (error) {
            throw new Error("Failed to fetch depute presidence", { cause: error });
        }
    },
};
