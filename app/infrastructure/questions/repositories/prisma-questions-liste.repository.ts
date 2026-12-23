import "server-only";

import { Prisma } from "@/app/infrastructure/db/generated/prisma";
import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { IQuestionsListeRepository } from "@/app/domains/questions/repositories/IQuestionsListeRepository";
import { QuestionsListeFilters, QUESTIONS_PAGE_SIZE } from "@/app/domains/questions/filters/questions-liste.filters";
import { QuestionItemEntity, QuestionsPageEntity, QuestionTexteEntity } from "@/app/domains/questions/entities/questions-liste.entity";

/** Sujet, rubrique et auteur, comparables à `filters.recherche` : minuscules, sans accents. */
const RECHERCHE_SQL = Prisma.sql`
    translate(lower(concat_ws(' ', q.libelle_analyse, q.rubrique, a.prenom, a.nom)),
              'àâäáãéèêëíìîïóòôöõúùûüçñ’', 'aaaaaeeeeiiiiooooouuuucn''')
`;

const COLONNES_SQL = Prisma.sql`
    q.uid,
    q.type_question,
    q.numero,
    COALESCE(q.date_question, q.date_reponse) AS date,
    q.rubrique,
    q.libelle_analyse,
    q.ministere_abrege,
    q.acteur_uid,
    a.prenom,
    a.nom,
    q.date_reponse,
    (btrim(COALESCE(q.texte_reponse, '')) <> '') AS repondue
`;

export const prismaQuestionsListeRepository: IQuestionsListeRepository = {
    async getQuestionsPage(filters: QuestionsListeFilters): Promise<QuestionsPageEntity> {
        const conditions = [Prisma.sql`q.legislature_snapshot = ${filters.legislature}`];
        if (filters.type) conditions.push(Prisma.sql`q.type_question = ${filters.type}`);
        if (filters.recherche) conditions.push(Prisma.sql`${RECHERCHE_SQL} LIKE ${"%" + filters.recherche + "%"}`);
        const from = Prisma.sql`
            FROM questions q
            LEFT JOIN acteurs a ON a.uid = q.acteur_uid
            WHERE ${Prisma.join(conditions, " AND ")}
        `;
        try {
            // La pagination se fait en base : l'ordre (plus récente d'abord) est donc fixé ici.
            const [rows, [count]] = await Promise.all([
                prisma.$queryRaw<QuestionItemEntity[]>`
                    SELECT ${COLONNES_SQL}
                    ${from}
                    ORDER BY COALESCE(q.date_question, q.date_reponse) DESC NULLS LAST, q.uid DESC
                    LIMIT ${QUESTIONS_PAGE_SIZE} OFFSET ${(filters.page - 1) * QUESTIONS_PAGE_SIZE}
                `,
                prisma.$queryRaw<{ total: number }[]>`SELECT COUNT(*)::int AS total ${from}`,
            ]);
            return { rows, total: count?.total ?? 0 };
        } catch (error) {
            throw new Error("Failed to fetch questions list", { cause: error });
        }
    },

    async getDeputeQuestionsListe(uid: string, legislature: number): Promise<QuestionItemEntity[]> {
        try {
            return await prisma.$queryRaw<QuestionItemEntity[]>`
                SELECT ${COLONNES_SQL}
                FROM questions q
                LEFT JOIN acteurs a ON a.uid = q.acteur_uid
                WHERE q.acteur_uid = ${uid}
                  AND q.legislature_snapshot = ${legislature}
            `;
        } catch (error) {
            throw new Error("Failed to fetch depute questions list", { cause: error });
        }
    },

    async getTexte(uid: string): Promise<QuestionTexteEntity | null> {
        try {
            const rows = await prisma.$queryRaw<QuestionTexteEntity[]>`
                SELECT texte_question, texte_reponse
                FROM questions
                WHERE uid = ${uid}
            `;
            return rows[0] ?? null;
        } catch (error) {
            throw new Error("Failed to fetch question text", { cause: error });
        }
    },
};
