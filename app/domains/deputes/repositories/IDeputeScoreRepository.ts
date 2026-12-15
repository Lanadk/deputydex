import { ScoreGlobalEntity, ScoreThemeEntity } from "@/app/domains/deputes/entities/score-theme.entity";

/** Source : `agg_deputes_score` et `agg_deputes_score_themes` (deputydex-data). */
export interface IDeputeScoreRepository {
    /** Score global ; `null` si le député n'a pas de ligne sur cette législature. */
    getScore(uid: string, legislature: number): Promise<ScoreGlobalEntity | null>;

    /** Ses thèmes, classés ou non ; vide s'il n'a pas de ligne sur cette législature. */
    getScoreThemes(uid: string, legislature: number): Promise<ScoreThemeEntity[]>;

    /**
     * A présidé l'Assemblée pendant la législature (mandat Président du
     * Bureau) : deputydex-data ne lui calcule pas de score.
     */
    aPresideAssemblee(uid: string, legislature: number): Promise<boolean>;
}
