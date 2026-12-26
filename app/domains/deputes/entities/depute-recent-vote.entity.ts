export type DeputeRecentVoteEntity = {
    scrutin_uid: string;
    scrutin_numero: string | null;
    titre: string | null;
    date_scrutin: Date | null;
    position: string;
    groupe_position: string | null;
    /** La position à laquelle comparer le vote ; `null` : pas de comparaison (censure, moins de 5 votants, non-inscrits, égalité). */
    groupe_position_reference: string | null;
};
