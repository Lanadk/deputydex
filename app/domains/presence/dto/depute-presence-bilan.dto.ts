/** Les deux nombres du taux de présence d'un député sur une législature. */
export interface DeputePresenceBilanDTO {
    joursAttendus: number;
    /** Jours attendus où une présence est relevée. */
    joursPresents: number;
    /** En %, 1 décimale ; null sans jour attendu. */
    taux: number | null;
}
