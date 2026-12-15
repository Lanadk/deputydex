import { ScoreThemeRefEntity } from "@/app/domains/deputes/entities/score-classement.entity";
import { GroupeScoreReferenceEntity, ScorePercentileEntity, ScoreScenarioRefEntity } from "@/app/domains/deputes/entities/score-bareme.entity";

/** Source : `ref_score_themes`, `ref_score_scenarios`, `agg_deputes_score_themes` et `agg_groupes_score` (deputydex-data). */
export interface IScoreBaremeRepository {
    /** Thèmes actifs du score (poids non nul). */
    getThemes(): Promise<ScoreThemeRefEntity[]>;

    /** Scénarios de barème, une ligne par scénario et thème pondéré (une seule, sans thème, pour le barème par défaut). */
    getScenarios(): Promise<ScoreScenarioRefEntity[]>;

    /** Percentiles de tous les députés de la législature, thème par thème ; vide sans score sur cette législature. */
    getPercentiles(legislature: number): Promise<ScorePercentileEntity[]>;

    /** Groupes de la législature qui comptent dans le classement des groupes. */
    getGroupesReferences(legislature: number): Promise<GroupeScoreReferenceEntity[]>;
}
