/**
 * Un groupe du classement, sur le score global (`agg_groupes_score`, valeur
 * null) ou sur un thème (`agg_groupes_score_themes`). Groupe de moins de 15
 * membres : score sans rang.
 */
export type GroupeClassementEntity = {
    code: string;
    label: string;
    score: number | null;
    rang: number | null;
    valeur: number | null;
    nb_deputes: number | null;
};
