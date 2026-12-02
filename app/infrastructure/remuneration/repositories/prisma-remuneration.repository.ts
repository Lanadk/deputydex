import "server-only";

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { IRemunerationRepository } from "@/app/domains/remuneration/repositories/IRemunerationRepository";
import {
    AssembleeRemunerationDetailEntity,
    AssembleeRemunerationEntity,
    AssembleeRemunerationSeuilEntity,
    AssembleeRemunerationSessionEntity,
    AssembleeRemunerationSimulationEntity,
    DeputeParticipationSessionEntity,
    DeputeRemunerationDetailEntity,
    DeputeRemunerationEntity,
    DeputeRemunerationLigneEntity,
    DeputeRemunerationMoisEntity,
    DeputeRemunerationSessionEntity,
    DeputeSimulationSessionEntity,
    GroupeRemunerationEntity,
    RemunerationSimulationDetailEntity,
} from "@/app/domains/remuneration/entities/remuneration.entity";

// Montants NUMERIC : ::float impératif (sinon chaînes, voir prisma-groupes-stats.repository).
// Fonctions : codes du barème (`questeur`…) traduits en libellés par ref_indemnites_parlementaires.

export const prismaRemunerationRepository: IRemunerationRepository = {
    async getDepute(uid: string, legislature: number): Promise<DeputeRemunerationDetailEntity | null> {
        try {
            const [synthese, mois, sessions] = await Promise.all([
                prisma.$queryRaw<DeputeRemunerationEntity[]>`
                    SELECT d.depute_uid,
                           d.legislature,
                           d.premier_jour,
                           d.dernier_jour,
                           d.en_mandat,
                           d.mois_mandat::float,
                           d.indemnite_parlementaire_total::float,
                           d.indemnites_speciales_total::float,
                           d.retenues_total::float,
                           d.brut_total::float,
                           d.brut_mensuel_moyen::float,
                           d.brut_annuel_moyen::float,
                           d.indemnite_base_mensuelle::float,
                           d.indemnite_residence_mensuelle::float,
                           d.indemnite_fonction_mensuelle::float,
                           d.indemnites_speciales_mensuelles::float,
                           d.retenue_mensuelle::float,
                           d.brut_mensuel::float,
                           ARRAY(SELECT r.libelle
                                 FROM unnest(d.fonctions_actuelles) WITH ORDINALITY f(code, rang)
                                          JOIN (SELECT DISTINCT composante, libelle FROM ref_indemnites_parlementaires) r
                                               ON r.composante = f.code
                                 ORDER BY f.rang) AS fonctions_actuelles,
                           ARRAY(SELECT r.libelle
                                 FROM unnest(d.fonctions_exercees) WITH ORDINALITY f(code, rang)
                                          JOIN (SELECT DISTINCT composante, libelle FROM ref_indemnites_parlementaires) r
                                               ON r.composante = f.code
                                 ORDER BY f.rang) AS fonctions_exercees,
                           d.sessions_avec_retenue
                    FROM agg_deputes_remuneration d
                    WHERE d.depute_uid = ${uid}
                      AND d.legislature = ${legislature}
                    LIMIT 1
                `,
                // Ordre chronologique : série temporelle, pas un classement.
                prisma.$queryRaw<DeputeRemunerationMoisEntity[]>`
                    SELECT m.mois, m.jours_mandat, m.jours_mois,
                           m.indemnites_speciales::float, m.retenue_scrutins::float, m.brut::float
                    FROM agg_deputes_remuneration_mensuelle m
                    WHERE m.depute_uid = ${uid}
                      AND m.legislature = ${legislature}
                    ORDER BY m.mois
                `,
                prisma.$queryRaw<DeputeRemunerationSessionEntity[]>`
                    SELECT s.session_libelle, s.session_en_cours, s.jours_mandat, s.scrutins_solennels,
                           s.non_votes_statutaires, s.participations, s.taux_participation::float,
                           s.fraction_retenue::float, s.retenue_scrutins::float
                    FROM agg_deputes_remuneration_sessions s
                    WHERE s.depute_uid = ${uid}
                      AND s.legislature = ${legislature}
                    ORDER BY s.session_debut
                `,
            ]);
            if (!synthese[0]) return null;
            return { synthese: synthese[0], mois, sessions };
        } catch (error) {
            throw new Error("Failed to fetch depute remuneration", { cause: error });
        }
    },

    async getDeputes(legislature: number): Promise<DeputeRemunerationLigneEntity[]> {
        try {
            return await prisma.$queryRaw<DeputeRemunerationLigneEntity[]>`
                -- Cartes : députés en mandat ; un ancien député n'en a plus, son nom vient d'acteurs.
                SELECT d.depute_uid,
                       COALESCE(c.depute_full_name, NULLIF(TRIM(CONCAT(a.prenom, ' ', a.nom)), '')) AS depute_full_name,
                       COALESCE(c.depute_groupe_code, rg.code) AS depute_groupe_code,
                       d.brut_mensuel_moyen::float,
                       d.brut_mensuel::float,
                       d.mois_mandat::float,
                       d.indemnites_speciales_total::float,
                       d.retenues_total::float,
                       d.indemnites_speciales_mensuelles::float,
                       ARRAY(SELECT r.libelle
                             FROM unnest(d.fonctions_actuelles) WITH ORDINALITY f(code, rang)
                                      JOIN (SELECT DISTINCT composante, libelle FROM ref_indemnites_parlementaires) r
                                           ON r.composante = f.code
                             ORDER BY f.rang) AS fonctions_actuelles,
                       d.en_mandat
                FROM agg_deputes_remuneration d
                         LEFT JOIN agg_deputes_cards c
                                   ON c.depute_uid = d.depute_uid
                                       AND c.legislature = d.legislature
                         LEFT JOIN acteurs a ON a.uid = d.depute_uid
                         LEFT JOIN ref_groupes rg
                                   ON rg.groupe_id = d.groupe_id
                                       AND rg.groupe_legislature = d.legislature
                WHERE d.legislature = ${legislature}
            `;
        } catch (error) {
            throw new Error("Failed to fetch deputes remuneration", { cause: error });
        }
    },

    async getGroupes(legislature: number): Promise<GroupeRemunerationEntity[]> {
        // TBD (placeholder) et non-inscrits (pas un groupe politique) exclus,
        // comme les autres classements de groupes.
        try {
            return await prisma.$queryRaw<GroupeRemunerationEntity[]>`
                SELECT g.code AS groupe_code,
                       g.libelle AS groupe_label,
                       g.nb_deputes,
                       g.brut_mensuel_moyen::float,
                       g.indemnites_speciales_mensuelles_moyennes::float,
                       g.retenue_mensuelle_moyenne::float,
                       g.nb_deputes_avec_retenue,
                       g.brut_total::float,
                       g.retenues_total::float
                FROM agg_groupes_remuneration g
                WHERE g.legislature = ${legislature}
                  AND g.code <> 'TBD'
                  AND g.code NOT LIKE 'NI%'
            `;
        } catch (error) {
            throw new Error("Failed to fetch groupes remuneration", { cause: error });
        }
    },

    async getParticipationsSessions(legislature: number): Promise<DeputeParticipationSessionEntity[]> {
        // Même périmètre que agg_assemblee_remuneration_seuil : sessions terminées,
        // au moins 10 votes solennels pour le député (filtre sur les colonnes de la vue).
        try {
            return await prisma.$queryRaw<DeputeParticipationSessionEntity[]>`
                SELECT s.depute_uid,
                       COALESCE(c.depute_full_name, NULLIF(TRIM(CONCAT(a.prenom, ' ', a.nom)), '')) AS depute_full_name,
                       COALESCE(c.depute_groupe_code, rg.code) AS depute_groupe_code,
                       s.session_libelle,
                       (s.scrutins_solennels - s.non_votes_statutaires)::int AS votes,
                       s.participations
                FROM agg_deputes_remuneration_sessions s
                         JOIN agg_deputes_remuneration d
                              ON d.depute_uid = s.depute_uid
                                  AND d.legislature = s.legislature
                         LEFT JOIN agg_deputes_cards c
                                   ON c.depute_uid = s.depute_uid
                                       AND c.legislature = s.legislature
                         LEFT JOIN acteurs a ON a.uid = s.depute_uid
                         LEFT JOIN ref_groupes rg
                                   ON rg.groupe_id = d.groupe_id
                                       AND rg.groupe_legislature = d.legislature
                WHERE s.legislature = ${legislature}
                  AND NOT s.session_en_cours
                  AND s.scrutins_solennels - s.non_votes_statutaires >= 10
            `;
        } catch (error) {
            throw new Error("Failed to fetch participations sessions", { cause: error });
        }
    },

    async getAssemblee(legislature: number): Promise<AssembleeRemunerationDetailEntity | null> {
        try {
            const [synthese, sessions, seuil] = await Promise.all([
                prisma.$queryRaw<AssembleeRemunerationEntity[]>`
                    SELECT a.legislature, a.nb_deputes,
                           a.brut_total::float, a.indemnites_speciales_total::float, a.retenues_total::float,
                           a.brut_mensuel_moyen::float, a.retenue_mensuelle_moyenne::float,
                           a.brut_mensuel_min::float, a.brut_mensuel_median::float, a.brut_mensuel_max::float,
                           a.nb_deputes_avec_retenue, a.nb_deputes_avec_fonction
                    FROM agg_assemblee_remuneration a
                    WHERE a.legislature = ${legislature}
                `,
                // Sessions sans scrutin solennel (début d'une législature en été) écartées.
                prisma.$queryRaw<AssembleeRemunerationSessionEntity[]>`
                    SELECT s.session_libelle, s.session_en_cours, s.scrutins_solennels, s.nb_deputes,
                           s.nb_deputes_retenue_tiers, s.nb_deputes_retenue_deux_tiers,
                           s.taux_participation_moyen::float, s.retenues_total::float
                    FROM agg_assemblee_remuneration_sessions s
                    WHERE s.legislature = ${legislature}
                      AND s.scrutins_solennels > 0
                    ORDER BY s.session_debut
                `,
                // Ordre de l'axe (écart croissant), pas un classement.
                prisma.$queryRaw<AssembleeRemunerationSeuilEntity[]>`
                    SELECT r.ecart, r.nb_cas, r.nb_cas_legislature
                    FROM agg_assemblee_remuneration_seuil r
                    WHERE r.legislature = ${legislature}
                    ORDER BY r.ecart
                `,
            ]);
            if (!synthese[0]) return null;
            return { synthese: synthese[0], sessions, seuil };
        } catch (error) {
            throw new Error("Failed to fetch assemblee remuneration", { cause: error });
        }
    },

    async getSimulation(legislature: number): Promise<RemunerationSimulationDetailEntity | null> {
        try {
            const [synthese, points] = await Promise.all([
                prisma.$queryRaw<AssembleeRemunerationSimulationEntity[]>`
                    SELECT a.legislature, a.nb_cas,
                           a.nb_cas_retenue, a.nb_cas_retenue_deux_tiers,
                           a.nb_cas_retenue_simulee, a.nb_cas_retenue_deux_tiers_simulee,
                           a.taux_solennels_moyen::float, a.taux_participation_moyen::float,
                           a.nb_deputes_avec_retenue, a.nb_deputes_avec_retenue_simulee,
                           a.retenues_total::float, a.retenues_simulees_total::float
                    FROM agg_assemblee_remuneration_simulation a
                    WHERE a.legislature = ${legislature}
                `,
                // Même périmètre que nb_cas de agg_assemblee_remuneration_simulation.
                prisma.$queryRaw<DeputeSimulationSessionEntity[]>`
                    SELECT s.depute_uid,
                           COALESCE(c.depute_full_name, NULLIF(TRIM(CONCAT(a.prenom, ' ', a.nom)), '')) AS depute_full_name,
                           COALESCE(c.depute_groupe_code, rg.code) AS depute_groupe_code,
                           s.session_libelle,
                           s.votes_solennels,
                           s.participations_solennels,
                           s.votes,
                           s.participations,
                           s.fraction_retenue::float,
                           s.fraction_retenue_simulee::float
                    FROM agg_deputes_remuneration_simulation s
                             JOIN agg_deputes_remuneration d
                                  ON d.depute_uid = s.depute_uid
                                      AND d.legislature = s.legislature
                             LEFT JOIN agg_deputes_cards c
                                       ON c.depute_uid = s.depute_uid
                                           AND c.legislature = s.legislature
                             LEFT JOIN acteurs a ON a.uid = s.depute_uid
                             LEFT JOIN ref_groupes rg
                                       ON rg.groupe_id = d.groupe_id
                                           AND rg.groupe_legislature = d.legislature
                    WHERE s.legislature = ${legislature}
                      AND NOT s.session_en_cours
                      AND s.votes_solennels >= 10
                `,
            ]);
            if (!synthese[0]) return null;
            return { synthese: synthese[0], points };
        } catch (error) {
            throw new Error("Failed to fetch remuneration simulation", { cause: error });
        }
    },
};
