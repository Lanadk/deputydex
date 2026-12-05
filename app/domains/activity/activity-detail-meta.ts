/**
 * Colonne JSON `meta` d'un détail d'activité : ses clés dépendent du domaine
 * (position et titre d'un vote, numéro et sort d'un amendement…).
 */
export type ActivityDetailMeta = {
    type: string;
    position?: string;
    titre?: string;
    numero?: string | number;
    sort?: string;
    [key: string]: unknown;
};
