import "server-only";

import { Prisma } from "@/app/infrastructure/db/generated/prisma";
import { jointuresIdentite } from "@/app/infrastructure/db/identite-depute.sql";
import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import type { TypeQuestion } from "@/app/domains/questions/question-type";
import { IQuestionsListeRepository } from "@/app/domains/questions/repositories/IQuestionsListeRepository";
import { QuestionsListeFilters, QUESTIONS_PAGE_SIZE } from "@/app/domains/questions/filters/questions-liste.filters";
import { QuestionItemEntity, QuestionsPageEntity, QuestionTexteEntity, ThemeQuestionsEntity } from "@/app/domains/questions/entities/questions-liste.entity";

/** Sujet, rubrique et auteur, comparables à `filters.recherche` : minuscules, sans accents. */
const RECHERCHE_SQL = Prisma.sql`
    translate(lower(concat_ws(' ', q.libelle_analyse, q.rubrique, a.prenom, a.nom)),
              'àâäáãéèêëíìîïóòôöõúùûüçñ’', 'aaaaaeeeeiiiiooooouuuucn''')
`;

const REPONDUE_SQL = Prisma.sql`(btrim(COALESCE(q.texte_reponse, '')) <> '')`;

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
    photo.photo_path,
    grp.groupe_code,
    q.date_reponse,
    ${REPONDUE_SQL} AS repondue
`;

const FROM_SANS_IDENTITE_SQL = Prisma.sql`
    FROM questions q
    LEFT JOIN acteurs a ON a.uid = q.acteur_uid
`;

const FROM_SQL = Prisma.sql`
    ${FROM_SANS_IDENTITE_SQL}
    ${jointuresIdentite(Prisma.sql`q.acteur_uid`, Prisma.sql`q.legislature_snapshot`)}
`;

export const prismaQuestionsListeRepository: IQuestionsListeRepository = {
    async getQuestionsPage(filters: QuestionsListeFilters): Promise<QuestionsPageEntity> {
        const conditions = [Prisma.sql`q.legislature_snapshot = ${filters.legislature}`];
        if (filters.type) conditions.push(Prisma.sql`q.type_question = ${filters.type}`);
        if (filters.recherche) conditions.push(Prisma.sql`${RECHERCHE_SQL} LIKE ${"%" + filters.recherche + "%"}`);
        if (filters.theme) conditions.push(Prisma.sql`btrim(q.rubrique) = ${filters.theme}`);
        if (filters.groupe) conditions.push(Prisma.sql`grp.groupe_code = ${filters.groupe}`);
        if (filters.reponse === "avec") conditions.push(REPONDUE_SQL);
        if (filters.reponse === "sans") conditions.push(Prisma.sql`NOT ${REPONDUE_SQL}`);
        const where = Prisma.sql`WHERE ${Prisma.join(conditions, " AND ")}`;
        // Photo et groupe ne servent au comptage que si l'on filtre sur le groupe.
        const fromComptage = filters.groupe ? FROM_SQL : FROM_SANS_IDENTITE_SQL;
        try {
            // La pagination se fait en base : l'ordre (plus récente d'abord) est donc fixé ici.
            const [rows, [count]] = await Promise.all([
                prisma.$queryRaw<QuestionItemEntity[]>`
                    SELECT ${COLONNES_SQL}
                    ${FROM_SQL} ${where}
                    ORDER BY COALESCE(q.date_question, q.date_reponse) DESC NULLS LAST, q.uid DESC
                    LIMIT ${QUESTIONS_PAGE_SIZE} OFFSET ${(filters.page - 1) * QUESTIONS_PAGE_SIZE}
                `,
                prisma.$queryRaw<{ total: number }[]>`SELECT COUNT(*)::int AS total ${fromComptage} ${where}`,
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
                ${FROM_SQL}
                WHERE q.acteur_uid = ${uid}
                  AND q.legislature_snapshot = ${legislature}
            `;
        } catch (error) {
            throw new Error("Failed to fetch depute questions list", { cause: error });
        }
    },

    async getThemesParType(legislature: number, type: TypeQuestion): Promise<ThemeQuestionsEntity[]> {
        const colonne = { QG: Prisma.sql`nb_qg`, QOSD: Prisma.sql`nb_qosd`, QE: Prisma.sql`nb_qe` }[type];
        try {
            return await prisma.$queryRaw<ThemeQuestionsEntity[]>`
                SELECT theme, ${colonne} AS nb_questions
                FROM agg_assemblee_questions_themes
                WHERE legislature = ${legislature}
                  AND ${colonne} > 0
            `;
        } catch (error) {
            throw new Error("Failed to fetch questions themes by type", { cause: error });
        }
    },

    async getQuestion(uid: string): Promise<(QuestionItemEntity & QuestionTexteEntity) | null> {
        try {
            const rows = await prisma.$queryRaw<(QuestionItemEntity & QuestionTexteEntity)[]>`
                SELECT ${COLONNES_SQL}, q.texte_question, q.texte_reponse
                ${FROM_SQL}
                WHERE q.uid = ${uid}
            `;
            return rows[0] ?? null;
        } catch (error) {
            throw new Error("Failed to fetch question", { cause: error });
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
