import { DeputeClassementEntity, ScoreThemeRefEntity } from "@/app/domains/deputes/entities/score-classement.entity";

/** Source : `ref_score_themes`, `agg_deputes_score` et `agg_deputes_score_themes` (deputydex-data). */
export interface IDeputesClassementRepository {
    /** Thèmes actifs du score (poids non nul). */
    getThemes(): Promise<ScoreThemeRefEntity[]>;

    /** Députés de la législature sur le score global ; vide sans score sur cette législature. */
    getClassementGlobal(legislature: number): Promise<DeputeClassementEntity[]>;

    /** Députés de la législature sur un thème ; vide pour un thème inconnu. */
    getClassementTheme(legislature: number, theme: string): Promise<DeputeClassementEntity[]>;
}
