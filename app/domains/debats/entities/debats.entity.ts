export interface DebatEntity {
    debat_id: string;
    jour: Date;
    titre: string | null;
    prises_de_parole: number;
    orateurs: number | null;
}

export interface ParagrapheEntity {
    id: string;
    acteur_uid: string | null;
    orateurs_libelle: string;
    texte: string;
}

export interface DebatsPageEntity {
    rows: DebatEntity[];
    total: number;
}
