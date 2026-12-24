/** Volumes par issue, communs aux vues des amendements. */
export interface IssuesAmendementsEntity {
    nb_deposes: number;
    nb_adoptes: number;
    nb_rejetes: number;
    nb_tombes: number;
    nb_non_soutenus: number;
    nb_retires: number;
    nb_irrecevables: number;
    nb_en_cours: number;
    taux_adoption: number;
}

export interface AmendementsTotalEntity extends IssuesAmendementsEntity {
    nb_par_deputes: number;
    nb_par_rapporteurs: number;
    nb_par_gouvernement: number;
    taux_adoption_deputes: number;
    taux_adoption_rapporteurs: number;
    taux_adoption_gouvernement: number;
}

export interface AmendementsGroupeEntity extends IssuesAmendementsEntity {
    groupe_uid: string;
    groupe_code: string | null;
    en_rapporteur: boolean;
}

export interface AmendementsDeputeEntity extends IssuesAmendementsEntity {
    uid: string;
    prenom: string | null;
    nom: string | null;
    groupe_code: string | null;
    en_rapporteur: boolean;
}

export interface AmendementsDossierEntity extends IssuesAmendementsEntity {
    dossier_uid: string;
    dossier_titre: string | null;
}

export interface CosignatureEntity {
    groupe_code: string | null;
    cosignataire_code: string | null;
    nb_amendements: number;
    part: number;
}
