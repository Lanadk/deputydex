/** Percentile d'un député sur un thème — une ligne de `agg_deputes_score_themes`. Null : non classé sur ce thème. */
export type ScorePercentileEntity = {
    acteur_uid: string;
    groupe_uid: string | null;
    theme: string;
    percentile: number | null;
};

/** Un groupe qui compte dans le classement des groupes (une ligne de `agg_groupes_score`), avec son code. */
export type GroupeScoreReferenceEntity = {
    groupe_uid: string;
    code: string;
};
