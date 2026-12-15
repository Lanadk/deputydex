/** Un thème du score, avec son poids par défaut. */
export interface ScoreBaremeThemeDTO {
    id: string;
    label: string;
    /** Ce que le thème mesure, en une phrase. */
    description: string;
    /** Poids par défaut, en % (la somme des poids vaut 100). */
    poids: number;
}

/** Un scénario de barème proposé à l'utilisateur. */
export interface ScoreBaremeScenarioDTO {
    id: string;
    label: string;
    description: string;
    /** Le barème par défaut (ses poids sont ceux des thèmes). */
    parDefaut: boolean;
    /** Poids en %, pour chaque thème de `ScoreBaremeDTO.themes` (0 : non compté) ; la somme vaut 100. */
    poids: Record<string, number>;
}

/** Percentiles d'un député, dans l'ordre de `ScoreBaremeDTO.themes`. */
export interface ScoreBaremeDeputeDTO {
    uid: string;
    /** Son groupe principal sur la législature. */
    groupeUid: string | null;
    /** De 0 à 1 ; null : non classé sur ce thème. */
    percentiles: (number | null)[];
}

/**
 * De quoi recalculer côté client le score global des députés et des groupes
 * d'une législature avec un barème choisi : seule la pondération finale
 * dépend des poids, les percentiles par thème n'en dépendent pas.
 */
export interface ScoreBaremeDTO {
    /** Du plus lourd au plus léger. */
    themes: ScoreBaremeThemeDTO[];
    /** Dans l'ordre d'affichage ; le barème par défaut en fait partie. */
    scenarios: ScoreBaremeScenarioDTO[];
    deputes: ScoreBaremeDeputeDTO[];
    /** Groupes qui comptent dans le classement des groupes. */
    groupes: { uid: string; code: string }[];
}
