import "server-only";

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { IQuestionsRepository } from "@/app/domains/questions/repositories/IQuestionsRepository";
import {
    DeputeQuestionsMensuellesEntity,
    DeputeQuestionsTotalEntity,
    QuestionsDeputeEntity,
    QuestionsGroupeEntity,
    QuestionsThemeEntity,
    QuestionsTotalEntity,
} from "@/app/domains/questions/entities/questions.entity";

export const prismaQuestionsRepository: IQuestionsRepository = {
    async getTotal(legislature: number): Promise<QuestionsTotalEntity | null> {
        try {
            const rows = await prisma.$queryRaw<QuestionsTotalEntity[]>`
                SELECT nb_questions, nb_qg, nb_qosd, nb_qe, nb_auteurs
                FROM agg_assemblee_questions
                WHERE legislature = ${legislature}
            `;
            return rows[0] ?? null;
        } catch (error) {
            throw new Error("Failed to fetch questions totals", { cause: error });
        }
    },

    async getThemes(legislature: number): Promise<QuestionsThemeEntity[]> {
        try {
            return await prisma.$queryRaw<QuestionsThemeEntity[]>`
                SELECT theme, nb_questions, rang
                FROM agg_assemblee_questions_themes
                WHERE legislature = ${legislature}
            `;
        } catch (error) {
            throw new Error("Failed to fetch questions themes", { cause: error });
        }
    },

    async getGroupes(legislature: number): Promise<QuestionsGroupeEntity[]> {
        try {
            return await prisma.$queryRaw<QuestionsGroupeEntity[]>`
                SELECT groupe_code, nb_auteurs, nb_questions, nb_qg, nb_qosd, nb_qe, nb_repondues, nb_qe_repondues,
                       nb_mots_questions_ecrites, nb_mots_reponses_ecrites
                FROM agg_groupes_questions
                WHERE legislature = ${legislature}
            `;
        } catch (error) {
            throw new Error("Failed to fetch questions by group", { cause: error });
        }
    },

    // Qui est classé (mandat assez long, hors présidence de l'Assemblée) et la
    // mesure par mois viennent du score d'activité, comme la page Classement.
    async getDeputes(legislature: number): Promise<QuestionsDeputeEntity[]> {
        try {
            return await prisma.$queryRaw<QuestionsDeputeEntity[]>`
                SELECT s.acteur_uid                     AS uid,
                       a.prenom,
                       a.nom,
                       rg.code                          AS groupe_code,
                       COALESCE(q.nb_questions, 0)::int AS nb_questions,
                       COALESCE(q.nb_repondues, 0)::int AS nb_repondues,
                       s.valeur::float8                 AS questions_par_mois
                FROM agg_deputes_score_themes s
                JOIN acteurs a ON a.uid = s.acteur_uid
                LEFT JOIN agg_deputes_questions q
                       ON q.acteur_uid = s.acteur_uid AND q.legislature = s.legislature
                LEFT JOIN LATERAL (
                    SELECT code
                    FROM ref_groupes
                    WHERE groupe_id = s.groupe_uid
                      AND groupe_legislature = s.legislature
                    LIMIT 1
                ) rg ON true
                WHERE s.legislature = ${legislature}
                  AND s.theme = 'questions'
                  AND s.rang IS NOT NULL
            `;
        } catch (error) {
            throw new Error("Failed to fetch questions by depute", { cause: error });
        }
    },

    async getDeputeTotal(uid: string, legislature: number): Promise<DeputeQuestionsTotalEntity | null> {
        try {
            const rows = await prisma.$queryRaw<DeputeQuestionsTotalEntity[]>`
                SELECT nb_questions, nb_qg, nb_qosd, nb_qe
                FROM agg_deputes_questions
                WHERE acteur_uid = ${uid}
                  AND legislature = ${legislature}
            `;
            return rows[0] ?? null;
        } catch (error) {
            throw new Error("Failed to fetch depute questions totals", { cause: error });
        }
    },

    async getDeputeThemes(uid: string, legislature: number): Promise<QuestionsThemeEntity[]> {
        try {
            return await prisma.$queryRaw<QuestionsThemeEntity[]>`
                SELECT theme, nb_questions, rang
                FROM agg_deputes_questions_themes
                WHERE acteur_uid = ${uid}
                  AND legislature = ${legislature}
            `;
        } catch (error) {
            throw new Error("Failed to fetch depute questions themes", { cause: error });
        }
    },

    async getDeputeQuestionsParMois(uid: string, legislature: number): Promise<DeputeQuestionsMensuellesEntity | null> {
        try {
            const rows = await prisma.$queryRaw<DeputeQuestionsMensuellesEntity[]>`
                SELECT valeur::float8 AS questions_par_mois
                FROM agg_deputes_score_themes
                WHERE acteur_uid = ${uid}
                  AND legislature = ${legislature}
                  AND theme = 'questions'
                  AND rang IS NOT NULL
            `;
            return rows[0] ?? null;
        } catch (error) {
            throw new Error("Failed to fetch depute monthly questions", { cause: error });
        }
    },
};
