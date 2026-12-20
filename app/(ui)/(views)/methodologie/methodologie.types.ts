/**
 * Une fiche de méthodologie explique un indicateur ou un mécanisme à plusieurs niveaux,
 * du plus accessible (`resume`) au plus fin (`technique`). Un niveau absent n'est pas affiché.
 */
export interface MethodologieFiche {
    /** Identifiant stable : sert d'ancre (`/methodologie#<theme>-<fiche>`) pour lier un graphique à sa fiche. */
    id: string;
    title: string;
    /** `redige` : la fiche est complète. `a-completer` : le squelette existe, le contenu reste à écrire. */
    statut: "redige" | "a-completer";
    /** Niveau 1 : ce que mesure l'indicateur, en langage courant. */
    resume?: string;
    /** Niveau 2 : la formule et les règles retenues, avec leurs cas limites. */
    formule?: string;
    regles?: string[];
    /** Pourquoi ce choix de calcul plutôt qu'un autre. */
    justification?: string;
    /** Ce que l'indicateur ne dit pas, ou dit mal. */
    limites?: string[];
    /** Niveau 3 : où le calcul vit (vues SQL, jobs, documents du dépôt de données). */
    technique?: {
        vues?: string[];
        documents?: string[];
    };
    sources?: { label: string; href?: string }[];
}

export interface MethodologieTheme {
    /** Identifiant stable, ancre de la section. */
    id: string;
    title: string;
    description: string;
    fiches: MethodologieFiche[];
}
