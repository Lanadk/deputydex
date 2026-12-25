/** Nombre d'occurrences, taux en %, place en « top N % », ou place parmi les groupes. */
export type BadgeUnit = "count" | "percent" | "top_percent" | "rank";

export interface DeputeBadgeProgressDTO {
    /** `null` : rien encore, ou pas assez de matière pour mesurer. */
    current: number | null;
    target: number;
    unit: BadgeUnit;
    /** Législature mesurée (taux et classements) ; `null` pour un compteur, cumulé. */
    legislature: number | null;
}

export interface BadgeObtentionDTO {
    legislature: number;
    /** Jour d'obtention (AAAA-MM-JJ). */
    earnedOn: string;
    /** Valeur à la fin de cette législature (ou à ce jour), dans l'unité du badge. */
    value: number | null;
}

export interface DeputeBadgeDTO {
    id: string;
    label: string;
    description: string;
    /** Forme du badge (un `ArenaBadgeVariant`, saisi dans le référentiel). */
    shape: string;
    /** Jour d'obtention (AAAA-MM-JJ) ; `null` : pas encore obtenu. */
    earnedOn: string | null;
    /** Nombre d'obtentions (0 : pas encore obtenu). */
    timesEarned: number;
    /** Chaque obtention d'un taux ou d'un classement ; vide pour un compteur. */
    history: BadgeObtentionDTO[];
    progress: DeputeBadgeProgressDTO;
}
