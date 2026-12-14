import { ScoreUnite } from "@/app/domains/deputes/dto/depute-score.dto";

/** Un thème actif du score (poids non nul) — une ligne de `ref_score_themes` (deputydex-data). */
export type ScoreThemeRefEntity = {
    theme: string;
    libelle: string;
    description: string;
    unite: ScoreUnite;
    /** Poids relatif du thème (seul l'ordre compte ici). */
    poids: number;
};

/**
 * Un député du classement, sur le score global (`agg_deputes_score`, valeur
 * null) ou sur un thème (`agg_deputes_score_themes`). Non classé : score et
 * rang null.
 */
export type DeputeClassementEntity = {
    uid: string;
    prenom: string | null;
    nom: string | null;
    photo_path: string | null;
    groupe_code: string | null;
    groupe_label: string | null;
    score: number | null;
    rang: number | null;
    valeur: number | null;
};
