/**
 * Classement d'une journée d'un député pour le taux de présence. Mêmes règles que
 * `mv_deputes_presence_jour` (deputydex-data), qui calcule les chiffres affichés :
 * toute évolution de la vue doit se refléter ici.
 */
export interface JourneeDepute {
    /** Une séance publique avec au moins un scrutin public (hors motion de censure). */
    seanceAvecScrutin: boolean;
    /** Membre d'un organe réuni ce jour-là. */
    convoqueEnCommission: boolean;
    votePersonnel: boolean;
    voteParDelegation: boolean;
    /** Prise de parole, interruption ou présidence de séance. */
    parole: boolean;
    presentEnCommission: boolean;
}

/**
 * - `presente` : jour attendu et présence relevée (compte au numérateur et au dénominateur) ;
 * - `absente` : jour attendu sans trace (compte au dénominateur seulement) ;
 * - `hors-taux-presente` : présence un jour non attendu (hors du taux) ;
 * - `hors-taux` : jour non attendu, sans trace.
 */
export type VerdictJournee = "presente" | "absente" | "hors-taux-presente" | "hors-taux";

export function classerJournee(journee: JourneeDepute): VerdictJournee {
    const attendu = journee.seanceAvecScrutin || journee.convoqueEnCommission;
    // Le vote par délégation est émis par un collègue : il ne prouve pas une présence.
    const present = journee.votePersonnel || journee.parole || journee.presentEnCommission;
    if (attendu) return present ? "presente" : "absente";
    return present ? "hors-taux-presente" : "hors-taux";
}
