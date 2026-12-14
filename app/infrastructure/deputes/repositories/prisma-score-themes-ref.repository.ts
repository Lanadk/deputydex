import "server-only";

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { ScoreThemeRefEntity } from "@/app/domains/deputes/entities/score-classement.entity";

/** Thèmes actifs du score : les vues de score ignorent les thèmes de poids nul. */
export async function fetchScoreThemesRef(): Promise<ScoreThemeRefEntity[]> {
    try {
        return await prisma.$queryRaw<ScoreThemeRefEntity[]>`
            SELECT t.theme, t.libelle, t.description, t.unite, t.poids::float8 AS poids
            FROM ref_score_themes t
            WHERE t.poids > 0
        `;
    } catch (error) {
        throw new Error("Failed to fetch score themes", { cause: error });
    }
}
