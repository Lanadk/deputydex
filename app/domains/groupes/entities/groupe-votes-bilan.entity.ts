/**
 * Bilan des votes d'un groupe sur une législature, en nombres — une ligne de
 * `agg_groupes_stats_votes_bilan` (deputydex-data). Absents reconstitués par la
 * vue : membres du groupe à la date du scrutin sans aucune ligne de vote.
 */
export type GroupeVotesBilanEntity = {
    groupe_code: string;
    groupe_label: string | null;
    /** Scrutins tenus pendant que le groupe existait. */
    nb_scrutins: number;
    /** Dont scrutins où au moins un membre a voté pour, contre ou abstention. */
    nb_scrutins_participes: number;
    nb_pour: number;
    nb_contre: number;
    nb_abstentions: number;
    /** Non-votants statutaires (membre du Gouvernement, présidence de l'Assemblée ou de séance). */
    nb_non_votants: number;
    nb_absents: number;
};
