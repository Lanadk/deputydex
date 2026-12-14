import { ScoreUnite } from "@/app/domains/deputes/dto/depute-score.dto";

/**
 * Un thème du score d'un groupe, lu de deux façons : le score médian de ses
 * députés, et le classement du groupe parmi les groupes de la législature.
 */
export interface GroupeScoreComposanteDTO {
    id: string;
    label: string;
    /** Ce que le thème mesure, en une phrase. */
    description: string;
    /** Poids dans le score global, en % (la somme des poids vaut 100). */
    poids: number;
    /** Médiane des scores (sur 100) de ses députés sur ce thème ; null = pas de donnée. */
    score: number | null;
    /** Rang du groupe parmi les groupes de la législature (1 = le premier). */
    rang: number | null;
    /** Nombre de groupes classés. */
    effectif: number | null;
    /** Valeur brute du groupe, rapportée à son effectif, dans l'unité `unite`. */
    valeur: number | null;
    unite: ScoreUnite;
}

/**
 * Score d'un groupe parlementaire sur 100, pour une législature : la médiane
 * des scores de ses députés, avec son rang parmi les groupes. Une première
 * idée du groupe, pas un jugement.
 */
export interface GroupeScoreDTO {
    /** Médiane des scores globaux de ses députés ; null = pas assez de données. */
    score: number | null;
    /** Rang du groupe parmi les groupes de la législature (1 = le premier). */
    rang: number | null;
    /** Nombre de groupes classés. */
    effectif: number | null;
    /** Ses thèmes, du plus lourd au plus léger ; vide sans score sur la législature (ex. non-inscrits). */
    composantes: GroupeScoreComposanteDTO[];
}
