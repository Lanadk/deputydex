/** Les contenus que l'assistant sait chercher et lire. */
export type ContentKind =
    | "debats"
    | "amendements"
    | "questions"
    | "reunions"
    | "scrutins"
    | "dossiers"
    | "deputes"
    | "groupes";

/** Un document du moteur, tel que `deputydex-search` l'indexe. */
export type ContentEntity = { id: string } & Record<string, unknown>;

export interface ContentQuery {
    /** Mots cherchés ; vide : tous les documents des filtres. */
    words: string;
    /** Expression exacte. */
    phrase: string;
    filters: string[];
    sort: string[];
    offset: number;
    limit: number;
    /** Champs à rendre ; absent : tous. */
    fields?: string[];
}

export interface TallyQuery {
    phrase: string;
    filters: string[];
    /** Le champ dont chaque valeur est comptée ; absent : le total seul. */
    field?: string;
}

/** Le nombre de documents, en tout puis par valeur, de la plus fréquente à la plus rare. */
export interface ContentTally {
    total: number;
    counts: { value: string; count: number }[];
}

export interface ContentPage {
    total: number;
    items: ContentEntity[];
}
