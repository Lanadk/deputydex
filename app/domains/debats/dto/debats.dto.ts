/** Débat : un point de l'ordre du jour d'une séance publique. */
export interface DebatDTO {
    id: string;
    /** Jour de la séance (AAAA-MM-JJ). */
    jour: string;
    titre: string | null;
    /** Paragraphes prononcés (ceux d'un député, sur sa fiche). */
    paragraphes: number;
    /** null sur la fiche d'un député. */
    orateurs: number | null;
}

/** Prise de parole : les paragraphes qui se suivent d'un même orateur. */
export interface ParoleDTO {
    /** Identifiant du premier paragraphe. */
    id: string;
    acteurUid: string | null;
    orateur: string;
    texte: string;
}
