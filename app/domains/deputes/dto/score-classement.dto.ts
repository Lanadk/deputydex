import { ScoreUnite } from "@/app/domains/deputes/dto/depute-score.dto";

/** Le classement sur le score global, par opposition à un thème. */
export const THEME_GLOBAL = "global";

/** Un thème qu'on peut choisir pour le classement, du plus lourd au plus léger. */
export interface ScoreThemeOptionDTO {
    id: string;
    label: string;
    /** Ce que le thème mesure, en une phrase. */
    description: string;
    unite: ScoreUnite;
}

/** Ce qui est commun aux classements des députés et des groupes. */
export interface ScoreClassementDTO<L> {
    /** `THEME_GLOBAL` ou l'id d'un thème. */
    theme: string;
    /** Unité de `valeur` sur un thème ; null sur le score global. */
    unite: ScoreUnite | null;
    /** Nombre de classés (avec un rang). */
    effectif: number;
    themes: ScoreThemeOptionDTO[];
    /** Classés par rang, puis les non classés. */
    lignes: L[];
}

export interface DeputeClassementLigneDTO {
    uid: string;
    prenom: string | null;
    nom: string | null;
    photoPath: string | null;
    /** Son groupe principal sur la législature. */
    groupeCode: string | null;
    groupeLabel: string | null;
    /** Sur 100 ; null = non classé. */
    score: number | null;
    rang: number | null;
    /** Valeur brute du thème ; null sur le score global. */
    valeur: number | null;
}

export type DeputesClassementDTO = ScoreClassementDTO<DeputeClassementLigneDTO>;
