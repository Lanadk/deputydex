export type DeputeIdentityEntity = {
    uid: string;
    prenom: string | null;
    nom: string | null;
    civilite: string | null;
    date_naissance: Date | null;
    /** Fin de la législature demandée, 
ull pour celle en cours. */
    legislature_fin: Date | null;
    profession_libelle: string | null;
    profession_categorie: string | null;
    profession_famille: string | null;
    uri_hatvp: string | null;
    photo_path: string | null;
    groupe_code: string | null;
    groupe_label: string | null;
    groupe_actif: boolean;
    region: string | null;
    departement: string | null;
    num_circo: string | null;
};