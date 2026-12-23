export interface DebatEntity {
    debat_id: string;
    jour: Date;
    titre: string | null;
    prises_de_parole: number;
    orateurs: number | null;
    principaux_orateurs: { uid: string; nom: string; photo_path: string | null; groupe_code: string | null }[] | null;
}

export interface ParagrapheEntity {
    id: string;
    acteur_uid: string | null;
    /** Tous les orateurs du paragraphe, le premier compris. */
    orateur_uids: string[] | null;
    orateurs_libelle: string;
    /** Qualités imprimées de ses orateurs (« ministre », « rapporteur »…). */
    qualite: string | null;
    photo_path: string | null;
    groupe_code: string | null;
    /** Intertitre du compte rendu, quand le paragraphe en ouvre ou en suit un. */
    rubrique: string | null;
    texte: string;
}

export interface DebatsPageEntity {
    rows: DebatEntity[];
    total: number;
}
