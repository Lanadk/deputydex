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
}

export interface ContentPage {
    total: number;
    items: ContentEntity[];
}
