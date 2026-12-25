export interface MesuresParoleDTO {
    camp: string;
    prisesDeParole: number;
    mots: number;
    /** Temps de parole estimé, en secondes ; null s'il ne peut pas l'être. */
    tempsSecondes: number | null;
}

export interface CampParoleDTO extends MesuresParoleDTO {
    orateurs: number;
}

export interface OrateurParoleDTO extends MesuresParoleDTO {
    key: string;
    /** null : intervenant sans fiche à l'Assemblée. */
    acteurUid: string | null;
    nom: string;
}

export interface PrisesDeParoleDTO {
    /** Du camp qui a prononcé le plus de mots à celui qui en a prononcé le moins. */
    camps: CampParoleDTO[];
    /** Même ordre. Qui a changé de camp (député puis ministre) a une ligne par camp. */
    orateurs: OrateurParoleDTO[];
    /** Part des mots sur laquelle porte le temps de parole, en % ; null sans temps estimé. */
    partChronometree: number | null;
}
