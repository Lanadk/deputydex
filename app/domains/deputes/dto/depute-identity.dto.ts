export type DeputeIdentityDTO = {
    uid: string;
    prenom: string | null;
    nom: string | null;
    civilite: string | null;
    dateNaissance: string | null;
    /** Vrai quand ge est celui de la fin d'une législature terminée. */
    ageFinDeLegislature?: boolean;
    age: number | null;
    professionLibelle: string | null;
    professionCategorie: string | null;
    professionFamille: string | null;
    photoUrl: string | null;
    groupeCode: string | null;
    groupeLabel: string | null;
    groupeActif: boolean;
    region: string | null;
    departement: string | null;
    numCirco: string | null;
    legislature: number;
    lienAN: string;
    lienHatvp: string | null;
};
