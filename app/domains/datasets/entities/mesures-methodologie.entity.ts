/** Une ligne de agg_methodologie_mesures : les chiffres d'une législature cités par les pages Méthodologie. */
export type MesuresLegislatureEntity = {
    legislature: number;
    donnees_au: Date | null;
    effectif_moyen: number | null;
    taux_presence: number | null;
    taux_participation_scrutins: number | null;
    votes_exprimes: number | null;
    votes_par_delegation: number | null;
    jours_seance_sans_scrutin: number;
    orateurs_moyens_sans_scrutin: number | null;
    presence_mediane: number | null;
    presence_min: number | null;
    presence_max: number | null;
    jours_annonces_non_tenus: number;
    positions_publiees: number | null;
    positions_contredites: number | null;
};

/** Minimum d'activité pour être classé sur un thème du score (ref_score_themes). */
export type SeuilScoreEntity = { theme: string; seuil: number };
