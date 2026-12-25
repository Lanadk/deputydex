interface MesuresParoleEntity {
    camp: string;
    nb_prises_de_parole: number;
    nb_mots: number;
    nb_mots_chronometres: number;
    /** Estimé ; null si aucune prise de parole n'a pu être chronométrée. */
    temps_de_parole_secondes: number | null;
}

export interface PrisesDeParoleCampEntity extends MesuresParoleEntity {
    nb_orateurs: number;
}

export interface PrisesDeParoleOrateurEntity extends MesuresParoleEntity {
    orateur_key: string;
    acteur_uid: string | null;
    orateur_nom: string;
}
