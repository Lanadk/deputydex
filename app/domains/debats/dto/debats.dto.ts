/** Portrait d'un orateur ; photo et groupe absents pour qui n'est pas député. */
export interface OrateurDTO {
    uid: string;
    nom: string;
    photo: string | null;
    groupeCode: string | null;
}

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
    principauxOrateurs: OrateurDTO[];
}

/** Prise de parole : les paragraphes qui se suivent d'un même orateur. */
export interface ParoleDTO {
    /** Identifiant du premier paragraphe. */
    id: string;
    acteurUid: string | null;
    orateur: string;
    photo: string | null;
    groupeCode: string | null;
    /** Membre du Gouvernement. */
    gouvernement: boolean;
    /** Partie du débat (une question, la discussion générale, un article…). */
    rubrique: string | null;
    texte: string;
}

export interface DebatDetailDTO extends DebatDTO {
    paroles: ParoleDTO[];
}

/** De quoi ouvrir la page d'un débat. */
export interface InterventionDebatDTO {
    id: string;
    legislature: number;
}
