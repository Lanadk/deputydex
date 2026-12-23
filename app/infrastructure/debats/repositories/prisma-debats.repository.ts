import "server-only";

import { Prisma } from "@/app/infrastructure/db/generated/prisma";
import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { IDebatsRepository } from "@/app/domains/debats/repositories/IDebatsRepository";
import { DebatsFilters, DEBATS_PAGE_SIZE } from "@/app/domains/debats/filters/debats.filters";
import { DebatEntity, DebatsPageEntity, ParagrapheEntity } from "@/app/domains/debats/entities/debats.entity";

/** Titre comparable à `filters.recherche` : minuscules, sans accents ni apostrophe typographique. */
const TITRE_NORMALISE_SQL = Prisma.sql`
    translate(lower(titre), 'àâäáãéèêëíìîïóòôöõúùûüçñ’', 'aaaaaeeeeiiiiooooouuuucn''')
`;

export const prismaDebatsRepository: IDebatsRepository = {
    async getDebatsPage(filters: DebatsFilters): Promise<DebatsPageEntity> {
        const recherche = filters.recherche
            ? Prisma.sql`AND ${TITRE_NORMALISE_SQL} LIKE ${"%" + filters.recherche + "%"}`
            : Prisma.empty;
        const where = Prisma.sql`WHERE legislature = ${filters.legislature} ${recherche}`;
        try {
            // La pagination se fait en base : l'ordre (plus récent d'abord) est donc fixé ici.
            const [rows, [count]] = await Promise.all([
                prisma.$queryRaw<DebatEntity[]>`
                    SELECT debat_id, jour, titre, prises_de_parole, orateurs
                    FROM agg_debats
                    ${where}
                    ORDER BY jour DESC, ordre, debat_id
                    LIMIT ${DEBATS_PAGE_SIZE} OFFSET ${(filters.page - 1) * DEBATS_PAGE_SIZE}
                `,
                prisma.$queryRaw<{ total: number }[]>`SELECT COUNT(*)::int AS total FROM agg_debats ${where}`,
            ]);
            return { rows, total: count?.total ?? 0 };
        } catch (error) {
            throw new Error("Failed to fetch debates", { cause: error });
        }
    },

    async getParagraphes(legislature: number, debatId: string): Promise<ParagrapheEntity[]> {
        try {
            return await prisma.$queryRaw<ParagrapheEntity[]>`
                SELECT i.id, i.acteur_uid, i.orateurs_libelle, i.texte
                FROM agg_debats d
                JOIN debats_interventions i ON i.id = ANY(d.intervention_ids)
                WHERE d.legislature = ${legislature}
                  AND d.debat_id = ${debatId}
                ORDER BY i.ordre, i.id
            `;
        } catch (error) {
            throw new Error("Failed to fetch debate speeches", { cause: error });
        }
    },

    async getDeputeDebats(uid: string, legislature: number): Promise<DebatEntity[]> {
        try {
            return await prisma.$queryRaw<DebatEntity[]>`
                SELECT debat_id, jour, titre, prises_de_parole, NULL::int AS orateurs
                FROM agg_deputes_debats
                WHERE acteur_uid = ${uid}
                  AND legislature = ${legislature}
            `;
        } catch (error) {
            throw new Error("Failed to fetch depute debates", { cause: error });
        }
    },
};
