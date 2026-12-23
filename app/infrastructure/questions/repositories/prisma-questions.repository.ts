import "server-only";

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { IQuestionsRepository } from "@/app/domains/questions/repositories/IQuestionsRepository";
import { QuestionsDeputeEntity, QuestionsThemeEntity, QuestionsTotalEntity } from "@/app/domains/questions/entities/questions.entity";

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

    async getThemes(legislature: number, limite: number): Promise<QuestionsThemeEntity[]> {
        try {
            return await prisma.$queryRaw<QuestionsThemeEntity[]>`
                SELECT theme, nb_questions, rang
                FROM agg_assemblee_questions_themes
                WHERE legislature = ${legislature}
                  AND rang <= ${limite}
            `;
        } catch (error) {
            throw new Error("Failed to fetch questions themes", { cause: error });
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
};
