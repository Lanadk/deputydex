import { ScoreThemeRefEntity } from "@/app/domains/deputes/entities/score-classement.entity";
import { GroupeScoreReferenceEntity, ScorePercentileEntity } from "@/app/domains/deputes/entities/score-bareme.entity";

/** Source : `ref_score_themes`, `agg_deputes_score_themes` et `ref_groupes` (deputydex-data). */
export interface IScoreBaremeRepository {
    /** Thèmes actifs du score (poids non nul). */
    getThemes(): Promise<ScoreThemeRefEntity[]>;

    /** Percentiles de tous les députés de la législature, thème par thème ; vide sans score sur cette législature. */
    getPercentiles(legislature: number): Promise<ScorePercentileEntity[]>;

    /** Groupes de la législature qui comptent dans le classement des groupes. */
    getGroupesReferences(legislature: number): Promise<GroupeScoreReferenceEntity[]>;
}
