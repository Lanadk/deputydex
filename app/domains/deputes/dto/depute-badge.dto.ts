export interface DeputeBadgeDTO {
    id: string;
    label: string;
    description: string;
    /** Forme du badge (un `ArenaBadgeVariant`, saisi dans le référentiel). */
    shape: string;
    /** Jour d'obtention (AAAA-MM-JJ) ; `null` : pas encore obtenu. */
    earnedOn: string | null;
}
