import "server-only";

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { IScoreBaremeRepository } from "@/app/domains/deputes/repositories/IScoreBaremeRepository";
import { GroupeScoreReferenceEntity, ScorePercentileEntity, ScoreScenarioRefEntity } from "@/app/domains/deputes/entities/score-bareme.entity";
import { fetchScoreThemesRef } from "@/app/infrastructure/deputes/repositories/prisma-score-themes-ref.repository";

export const prismaScoreBaremeRepository: IScoreBaremeRepository = {
    getThemes: fetchScoreThemesRef,

    async getScenarios(): Promise<ScoreScenarioRefEntity[]> {
        try {
            return await prisma.$queryRaw<ScoreScenarioRefEntity[]>`
                SELECT s.scenario, s.libelle, s.description, s.ordre, s.par_defaut,
                       p.theme, p.poids::float8 AS poids
                FROM ref_score_scenarios s
                LEFT JOIN ref_score_scenario_poids p ON p.scenario = s.scenario
            `;
        } catch (error) {
            throw new Error("Failed to fetch score scenarios", { cause: error });
        }
    },

    async getPercentiles(legislature: number): Promise<ScorePercentileEntity[]> {
        try {
            return await prisma.$queryRaw<ScorePercentileEntity[]>`
                SELECT s.acteur_uid, s.groupe_uid, s.theme, s.percentile::float8 AS percentile
                FROM agg_deputes_score_themes s
                WHERE s.legislature = ${legislature}
            `;
        } catch (error) {
            throw new Error("Failed to fetch score percentiles", { cause: error });
        }
    },

    // Les groupes classables sont ceux de agg_groupes_score ; ref_groupes donne leur code.
    async getGroupesReferences(legislature: number): Promise<GroupeScoreReferenceEntity[]> {
        try {
            return await prisma.$queryRaw<GroupeScoreReferenceEntity[]>`
                SELECT DISTINCT ON (s.groupe_uid) s.groupe_uid, rg.code
                FROM agg_groupes_score s
                JOIN ref_groupes rg
                    ON rg.groupe_id = s.groupe_uid
                   AND rg.groupe_legislature = s.legislature
                WHERE s.legislature = ${legislature}
                ORDER BY s.groupe_uid, rg.code
            `;
        } catch (error) {
            throw new Error("Failed to fetch score groupes", { cause: error });
        }
    },
};
