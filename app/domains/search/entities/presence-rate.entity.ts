/** Les taux d'un député sur une période, tels que les vues de `deputydex-data` les calculent. */
export interface PresenceRateEntity {
    uid: string;
    firstName: string | null;
    lastName: string | null;
    /** Code de son groupe le plus récent sur la période. */
    groupCode: string | null;
    /** Jours où sa présence était attendue. */
    expectedDays: number;
    presence: number | null;
    participation: number | null;
    /** A présidé l'Assemblée pendant la période (hors président d'âge). */
    presidedAssembly: boolean;
}
