import { ScoreUnite } from "@/app/domains/deputes/dto/depute-score.dto";

/**
 * Un thème du score d'activité d'un député ou d'un groupe — une ligne de
 * `agg_deputes_score_themes` ou `agg_groupes_score_themes` (deputydex-data).
 * Thème non classé (sous le seuil, sans donnée) : score, rang et effectif null.
 */
export type ScoreThemeEntity = {
    theme: string;
    libelle: string;
    description: string;
    unite: ScoreUnite;
    /** Poids dans le score global, en % (la somme des poids vaut 100). */
    poids: number;
    valeur: number | null;
    score: number | null;
    rang: number | null;
    effectif: number | null;
};

/** Score global d'un député ou d'un groupe — une ligne de `agg_deputes_score` ou `agg_groupes_score`. */
export type ScoreGlobalEntity = {
    score: number | null;
    rang: number | null;
    effectif: number | null;
};
