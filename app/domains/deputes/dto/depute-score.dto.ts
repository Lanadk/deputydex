/** Unité de la valeur brute d'un thème du score : un taux, ou un nombre rapporté à la durée du mandat. */
export type ScoreUnite = "pourcentage" | "par_mois" | "par_an";

/** Un thème du score d'un député (ex. votes solennels, questions au Gouvernement). */
export interface DeputeScoreComposanteDTO {
    id: string;
    label: string;
    /** Ce que le thème mesure, en une phrase. */
    description: string;
    /** Poids dans le score global, en % (la somme des poids vaut 100). */
    poids: number;
    /**
     * Score du thème sur 100 : pourcentage de députés de la législature qu'il
     * devance (un ex æquo n'est pas devancé). null = sous le seuil ou sans
     * donnée (thème ignoré, poids redistribué).
     */
    score: number | null;
    /** Rang parmi les députés classés sur ce thème (1 = le premier) ; null avec un score null. */
    rang: number | null;
    /** Nombre de députés classés sur ce thème. */
    effectif: number | null;
    /** Valeur brute mesurée (ex. 92 pour 92 %), dans l'unité `unite`. */
    valeur: number | null;
    unite: ScoreUnite;
}

/**
 * Score d'un député sur 100, pour une législature : son classement sur la
 * moyenne pondérée des scores de ses thèmes. Une première idée du député, pas
 * un jugement.
 */
export interface DeputeScoreDTO {
    /** Pourcentage de députés de la législature qu'il devance (un ex æquo n'est pas devancé) ; null = pas assez de données. */
    score: number | null;
    /** Rang parmi les députés classés (1 = le premier). */
    rang: number | null;
    /** Nombre de députés classés. */
    effectif: number | null;
    /** Ses thèmes, du plus lourd au plus léger ; vide sans score sur la législature. */
    composantes: DeputeScoreComposanteDTO[];
    /** A présidé l'Assemblée pendant la législature : il n'a pas de score, faute de pouvoir le comparer aux autres. */
    presideAssemblee: boolean;
}
