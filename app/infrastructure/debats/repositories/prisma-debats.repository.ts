import "server-only";

import { Prisma } from "@/app/infrastructure/db/generated/prisma";
import { jointuresIdentite } from "@/app/infrastructure/db/identite-depute.sql";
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
        const seanceDeQuestions = Prisma.sql`COALESCE(titre, '') ILIKE 'Questions%'`;
        const genre = filters.genre === null
            ? Prisma.empty
            : filters.genre === "questions" ? Prisma.sql`AND ${seanceDeQuestions}` : Prisma.sql`AND NOT ${seanceDeQuestions}`;
        const where = Prisma.sql`WHERE legislature = ${filters.legislature} ${recherche} ${genre}`;
        try {
            // La pagination se fait en base : l'ordre (plus récent d'abord) est donc fixé ici.
            const [rows, [count]] = await Promise.all([
                prisma.$queryRaw<DebatEntity[]>`
                    SELECT d.debat_id, d.jour, d.titre, d.prises_de_parole, d.orateurs, portraits.principaux_orateurs
                    FROM (
                        SELECT debat_id, jour, ordre, titre, prises_de_parole, orateurs, legislature, principaux_orateurs AS uids
                        FROM agg_debats
                        ${where}
                        ORDER BY jour DESC, ordre, debat_id
                        LIMIT ${DEBATS_PAGE_SIZE} OFFSET ${(filters.page - 1) * DEBATS_PAGE_SIZE}
                    ) d
                    LEFT JOIN LATERAL (
                        SELECT json_agg(json_build_object(
                                   'uid', a.uid,
                                   'nom', concat_ws(' ', a.prenom, a.nom),
                                   'photo_path', photo.photo_path,
                                   'groupe_code', grp.groupe_code
                               ) ORDER BY u.rang) AS principaux_orateurs
                        FROM unnest(d.uids) WITH ORDINALITY AS u(uid, rang)
                        JOIN acteurs a ON a.uid = u.uid
                        ${jointuresIdentite(Prisma.sql`a.uid`, Prisma.sql`d.legislature`)}
                    ) portraits ON true
                    ORDER BY d.jour DESC, d.ordre, d.debat_id
                `,
                prisma.$queryRaw<{ total: number }[]>`SELECT COUNT(*)::int AS total FROM agg_debats ${where}`,
            ]);
            return { rows, total: count?.total ?? 0 };
        } catch (error) {
            throw new Error("Failed to fetch debates", { cause: error });
        }
    },

    async getDebat(legislature: number, debatId: string): Promise<DebatEntity | null> {
        try {
            const rows = await prisma.$queryRaw<DebatEntity[]>`
                SELECT debat_id, jour, titre, prises_de_parole, orateurs, NULL::json AS principaux_orateurs
                FROM agg_debats
                WHERE legislature = ${legislature}
                  AND debat_id = ${debatId}
            `;
            return rows[0] ?? null;
        } catch (error) {
            throw new Error("Failed to fetch debate", { cause: error });
        }
    },

    async getParagraphes(legislature: number, debatId: string): Promise<ParagrapheEntity[]> {
        try {
            return await prisma.$queryRaw<ParagrapheEntity[]>`
                SELECT i.id, i.acteur_uid, i.orateurs_libelle, i.texte, photo.photo_path, grp.groupe_code,
                       (SELECT string_agg(o.qualite, ', ' ORDER BY o.ordre)
                        FROM debats_interventions_orateurs o
                        WHERE o.intervention_id = i.id) AS qualite
                FROM agg_debats d
                JOIN debats_interventions i ON i.id = ANY(d.intervention_ids)
                ${jointuresIdentite(Prisma.sql`i.acteur_uid`, Prisma.sql`d.legislature`)}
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
                SELECT debat_id, jour, titre, prises_de_parole, NULL::int AS orateurs, NULL::json AS principaux_orateurs
                FROM agg_deputes_debats
                WHERE acteur_uid = ${uid}
                  AND legislature = ${legislature}
            `;
        } catch (error) {
            throw new Error("Failed to fetch depute debates", { cause: error });
        }
    },
};
