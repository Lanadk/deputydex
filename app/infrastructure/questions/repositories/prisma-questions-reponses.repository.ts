import "server-only";

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { IQuestionsReponsesRepository } from "@/app/domains/questions/repositories/IQuestionsReponsesRepository";
import { QuestionsMinistereEntity, QuestionsReponsesEntity } from "@/app/domains/questions/entities/questions-reponses.entity";

export const prismaQuestionsReponsesRepository: IQuestionsReponsesRepository = {
    async getReponses(legislature: number): Promise<QuestionsReponsesEntity | null> {
        try {
            const rows = await prisma.$queryRaw<QuestionsReponsesEntity[]>`
                SELECT date_reference, nb_qe, nb_repondues, nb_en_attente, nb_closes, nb_attente_2_mois,
                       delai_median_jours, nb_delai_1_mois, nb_delai_2_mois, nb_delai_4_mois, nb_delai_6_mois,
                       nb_delai_12_mois, nb_delai_plus
                FROM agg_assemblee_questions_reponses
                WHERE legislature = ${legislature}
            `;
            return rows[0] ?? null;
        } catch (error) {
            throw new Error("Failed to fetch questions answers", { cause: error });
        }
    },

    async getMinisteres(legislature: number): Promise<QuestionsMinistereEntity[]> {
        try {
            return await prisma.$queryRaw<QuestionsMinistereEntity[]>`
                SELECT ministere, nb_questions, nb_repondues, taux_reponse, delai_median_jours,
                       premiere_question, derniere_question
                FROM agg_assemblee_questions_ministeres
                WHERE legislature = ${legislature}
            `;
        } catch (error) {
            throw new Error("Failed to fetch questions ministries", { cause: error });
        }
    },
};
