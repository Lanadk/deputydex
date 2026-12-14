import { ScoreGlobalEntity, ScoreThemeEntity } from "@/app/domains/deputes/entities/score-theme.entity";

/** Source : `agg_groupes_score` et `agg_groupes_score_themes` (deputydex-data). */
export interface IGroupeScoreRepository {
    /** Score global ; `null` si le groupe n'a pas de score sur cette législature (ex. non-inscrits). */
    getScore(code: string, legislature: number): Promise<ScoreGlobalEntity | null>;

    /** Ses thèmes ; vide s'il n'a pas de score sur cette législature. */
    getScoreThemes(code: string, legislature: number): Promise<ScoreThemeEntity[]>;
}
