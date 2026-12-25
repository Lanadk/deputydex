export type MesuresLegislatureDTO = {
    legislature: number;
    /** Date du dernier scrutin pris en compte, AAAA-MM-JJ. */
    donneesAu: string | null;
    effectifMoyen: number | null;
    tauxPresence: number | null;
    tauxParticipationScrutins: number | null;
    votesExprimes: number | null;
    votesParDelegation: number | null;
    joursSeanceSansScrutin: number;
    orateursMoyensSansScrutin: number | null;
    presenceMediane: number | null;
    presenceMin: number | null;
    presenceMax: number | null;
    joursAnnoncesNonTenus: number;
    positionsPubliees: number | null;
    positionsContredites: number | null;
};

export type MesuresMethodologieDTO = {
    /** De la plus ancienne législature à la plus récente. */
    legislatures: MesuresLegislatureDTO[];
    /** Seuil d'activité par thème du score. */
    seuilsScore: Record<string, number>;
};
