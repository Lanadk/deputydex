/** Nombre d'occurrences, taux en %, ou place en « top N % ». */
export type BadgeUnit = "count" | "percent" | "top_percent";

export interface DeputeBadgeProgressDTO {
    /** `null` : rien encore, ou pas assez de matière pour mesurer. */
    current: number | null;
    target: number;
    unit: BadgeUnit;
    /** Législature mesurée (taux et classements) ; `null` pour un compteur, cumulé. */
    legislature: number | null;
}

export interface DeputeBadgeDTO {
    id: string;
    label: string;
    description: string;
    /** Forme du badge (un `ArenaBadgeVariant`, saisi dans le référentiel). */
    shape: string;
    /** Jour d'obtention (AAAA-MM-JJ) ; `null` : pas encore obtenu. */
    earnedOn: string | null;
    progress: DeputeBadgeProgressDTO;
}
