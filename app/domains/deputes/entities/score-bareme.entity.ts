/** Percentile d'un député sur un thème — une ligne de `agg_deputes_score_themes`. Null : non classé sur ce thème. */
export type ScorePercentileEntity = {
    acteur_uid: string;
    groupe_uid: string | null;
    theme: string;
    percentile: number | null;
};

/**
 * Un scénario de barème et le poids d'un de ses thèmes — une ligne de
 * `ref_score_scenarios` jointe à `ref_score_scenario_poids` (deputydex-data).
 * theme et poids null : scénario sans poids (le barème par défaut).
 */
export type ScoreScenarioRefEntity = {
    scenario: string;
    libelle: string;
    description: string;
    ordre: number;
    par_defaut: boolean;
    theme: string | null;
    poids: number | null;
};

/** Un groupe qui compte dans le classement des groupes (une ligne de `agg_groupes_score`), avec son code. */
export type GroupeScoreReferenceEntity = {
    groupe_uid: string;
    code: string;
};
