import { ScoreThemeRefEntity } from "@/app/domains/deputes/entities/score-classement.entity";
import { GroupeClassementEntity } from "@/app/domains/groupes/entities/groupe-classement.entity";

/** Source : `ref_score_themes`, `agg_groupes_score` et `agg_groupes_score_themes` (deputydex-data). */
export interface IGroupesClassementRepository {
    /** Thèmes actifs du score (poids non nul). */
    getThemes(): Promise<ScoreThemeRefEntity[]>;

    /** Groupes de la législature sur le score global ; vide sans score sur cette législature. */
    getClassementGlobal(legislature: number): Promise<GroupeClassementEntity[]>;

    /** Groupes de la législature sur un thème ; vide pour un thème inconnu. */
    getClassementTheme(legislature: number, theme: string): Promise<GroupeClassementEntity[]>;
}
