/** Une composante du score d'un groupe (ex. cohésion, participation aux votes). */
export interface GroupeScoreComposanteDTO {
    id: string;
    label: string;
    /** Ce que la composante mesure, en une phrase. */
    description: string;
    /** Poids dans le score, en % (la somme des poids vaut 100). */
    poids: number;
    /** Sous-score sur 100 ; null = pas de donnée (composante ignorée, poids redistribué). */
    score: number | null;
}

/**
 * Score d'un groupe parlementaire sur 100, pour une législature : moyenne
 * pondérée de ses composantes. Une première idée du groupe, pas un jugement.
 */
export interface GroupeScoreDTO {
    /** Score sur 100 ; null = pas assez de données. */
    score: number | null;
    /** Part des groupes de la législature ayant un score inférieur, en %. */
    percentile: number | null;
    composantes: GroupeScoreComposanteDTO[];
    /** Données fictives (maquette) : l'interface l'annonce. */
    apercu: boolean;
}
