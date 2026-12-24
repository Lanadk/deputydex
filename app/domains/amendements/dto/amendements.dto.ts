export interface IssuesAmendementsDTO {
    deposes: number;
    adoptes: number;
    rejetes: number;
    tombes: number;
    nonSoutenus: number;
    retires: number;
    irrecevables: number;
    enCours: number;
    /** Adoptés ÷ amendements dont l'issue est connue, en %. */
    tauxAdoption: number;
}

export interface AmendementsTotalDTO extends IssuesAmendementsDTO {
    parDeputes: number;
    parRapporteurs: number;
    parGouvernement: number;
    tauxAdoptionDeputes: number;
    tauxAdoptionRapporteurs: number;
    tauxAdoptionGouvernement: number;
}

export interface AmendementsGroupeDTO extends IssuesAmendementsDTO {
    groupeUid: string;
    groupeCode: string | null;
}

export interface AmendementsDeputeDTO extends IssuesAmendementsDTO {
    uid: string;
    prenom: string | null;
    nom: string | null;
    groupeCode: string | null;
}

export interface AmendementsDossierDTO extends IssuesAmendementsDTO {
    dossierUid: string;
    titre: string | null;
}

export interface CosignatureDTO {
    groupeCode: string | null;
    cosignataireCode: string | null;
    amendements: number;
    /** En % des amendements du groupe auteur. */
    part: number;
}

/** Amendements déposés en son nom et ceux déposés comme rapporteur : jamais mélangés. */
export interface ParRole<T> {
    enSonNom: T[];
    rapporteurs: T[];
}

export interface AmendementsDTO {
    legislature: number;
    total: AmendementsTotalDTO | null;
    groupes: ParRole<AmendementsGroupeDTO>;
    deputes: ParRole<AmendementsDeputeDTO>;
    dossiers: AmendementsDossierDTO[];
    cosignatures: CosignatureDTO[];
}
