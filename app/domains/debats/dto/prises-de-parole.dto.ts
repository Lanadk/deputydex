export interface MesuresParoleDTO {
    camp: string;
    prisesDeParole: number;
    mots: number;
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
    /** Du camp qui prend le plus souvent la parole à celui qui la prend le moins. */
    camps: CampParoleDTO[];
    /** Même ordre. Qui a changé de camp (député puis ministre) a une ligne par camp. */
    orateurs: OrateurParoleDTO[];
}

/** La parole dans un débat, et dans toute sa séance. */
export type PrisesDeParoleSeanceDTO = { debat: PrisesDeParoleDTO; seance: PrisesDeParoleDTO };
