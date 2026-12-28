import "server-only";

import { Prisma } from "@/app/infrastructure/db/generated/prisma";
import { jointuresIdentite } from "@/app/infrastructure/db/identite-depute.sql";
import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { PREFIXE_SEANCE_DE_QUESTIONS } from "@/app/domains/debats/seance-de-questions";
import { IDebatsRepository } from "@/app/domains/debats/repositories/IDebatsRepository";
import { DebatsFilters, DEBATS_PAGE_SIZE } from "@/app/domains/debats/filters/debats.filters";
import { PrisesDeParoleCampEntity, PrisesDeParoleOrateurEntity } from "@/app/domains/debats/entities/prises-de-parole.entity";
import { DebatEntity, DebatsPageEntity, InterventionDebatEntity, ParagrapheEntity } from "@/app/domains/debats/entities/debats.entity";

/** Titre comparable à `filters.recherche` : minuscules, sans accents ni apostrophe typographique. */
const TITRE_NORMALISE_SQL = Prisma.sql`
    translate(lower(titre), 'àâäáãéèêëíìîïóòôöõúùûüçñ’', 'aaaaaeeeeiiiiooooouuuucn''')
`;

export const prismaDebatsRepository: IDebatsRepository = {
    async getDebatsPage(filters: DebatsFilters): Promise<DebatsPageEntity> {
        const recherche = filters.recherche
            ? Prisma.sql`AND ${TITRE_NORMALISE_SQL} LIKE ${"%" + filters.recherche + "%"}`
            : Prisma.empty;
        const seanceDeQuestions = Prisma.sql`COALESCE(titre, '') ILIKE ${PREFIXE_SEANCE_DE_QUESTIONS + "%"}`;
        const genre = filters.genre === null
            ? Prisma.empty
            : filters.genre === "questions" ? Prisma.sql`AND ${seanceDeQuestions}` : Prisma.sql`AND NOT ${seanceDeQuestions}`;
        const mois = filters.mois ? Prisma.sql`AND to_char(jour, 'YYYY-MM') = ${filters.mois}` : Prisma.empty;
        // Sous-requêtes non corrélées : la liste des débats d'un député ou d'un groupe n'est lue qu'une fois.
        const depute = filters.depute
            ? Prisma.sql`AND debat_id IN (
                SELECT debat_id FROM agg_deputes_debats
                WHERE legislature = ${filters.legislature} AND acteur_uid = ${filters.depute})`
            : Prisma.empty;
        const groupe = filters.groupe
            ? Prisma.sql`AND debat_id IN (
                SELECT dd.debat_id FROM agg_deputes_debats dd
                WHERE dd.legislature = ${filters.legislature}
                  AND EXISTS (
                      SELECT 1 FROM acteurs_groupes ag
                      JOIN ref_groupes rg ON rg.groupe_id = ag.groupe_id AND rg.groupe_legislature = ag.groupe_legislature
                      WHERE ag.acteur_uid = dd.acteur_uid
                        AND ag.groupe_legislature = ${filters.legislature} AND rg.code = ${filters.groupe}
                        AND dd.jour >= ag.date_debut AND (ag.date_fin IS NULL OR dd.jour <= ag.date_fin)))`
            : Prisma.empty;
        const where = Prisma.sql`WHERE legislature = ${filters.legislature} ${recherche} ${genre} ${mois} ${depute} ${groupe}`;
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
                        ${jointuresIdentite(Prisma.sql`a.uid`, Prisma.sql`d.legislature`, Prisma.sql`d.jour`)}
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

    async getInterventionDebat(interventionId: string): Promise<InterventionDebatEntity | null> {
        try {
            // Le débat se déduit du point de l'ordre du jour : une interruption, absente de `intervention_ids`, a aussi le sien.
            // Un point où seule la présidence parle n'a pas de débat : on ouvre alors le premier de la séance.
            const rows = await prisma.$queryRaw<InterventionDebatEntity[]>`
                SELECT d.debat_id, d.legislature
                FROM debats_interventions i
                LEFT JOIN debats_points p ON p.id = i.point_id
                JOIN agg_debats d ON starts_with(d.debat_id, i.compte_rendu_uid || '-')
                WHERE i.id = ${interventionId}
                ORDER BY d.debat_id = i.compte_rendu_uid || '-' || COALESCE(p.valeur_pts_odj, '0') DESC, d.ordre
                LIMIT 1
            `;
            return rows[0] ?? null;
        } catch (error) {
            throw new Error("Failed to fetch the debate of a speech", { cause: error });
        }
    },

    async getParagraphes(legislature: number, debatId: string): Promise<ParagrapheEntity[]> {
        try {
            return await prisma.$queryRaw<ParagrapheEntity[]>`
                SELECT i.id, i.acteur_uid, i.orateurs_libelle, i.texte, photo.photo_path, grp.groupe_code,
                       (SELECT string_agg(o.qualite, ', ' ORDER BY o.ordre)
                        FROM debats_interventions_orateurs o
                        WHERE o.intervention_id = i.id) AS qualite,
                       NULLIF(NULLIF(btrim(p.titre), ''), d.titre) AS rubrique
                FROM agg_debats d
                JOIN debats_interventions i ON i.id = ANY(d.intervention_ids)
                LEFT JOIN debats_points p ON p.id = i.point_id
                ${jointuresIdentite(Prisma.sql`i.acteur_uid`, Prisma.sql`d.legislature`, Prisma.sql`d.jour`)}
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

    async getPrisesDeParoleCamps(legislature: number, perimetre: string): Promise<PrisesDeParoleCampEntity[]> {
        try {
            return await prisma.$queryRaw<PrisesDeParoleCampEntity[]>`
                SELECT camp, nb_orateurs, nb_prises_de_parole, nb_mots
                FROM agg_debats_camps
                WHERE legislature = ${legislature}
                  AND scope_id = ${perimetre}
            `;
        } catch (error) {
            throw new Error("Failed to fetch speeches by group", { cause: error });
        }
    },

    async getPrisesDeParoleOrateurs(legislature: number, perimetre: string): Promise<PrisesDeParoleOrateurEntity[]> {
        try {
            return await prisma.$queryRaw<PrisesDeParoleOrateurEntity[]>`
                SELECT orateur_key, acteur_uid, orateur_nom, camp, nb_prises_de_parole, nb_mots
                FROM agg_debats_orateurs
                WHERE legislature = ${legislature}
                  AND scope_id = ${perimetre}
            `;
        } catch (error) {
            throw new Error("Failed to fetch speeches by speaker", { cause: error });
        }
    },
};
