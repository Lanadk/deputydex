/** Camp d'une prise de parole : le code d'un groupe politique, le Gouvernement, ou les autres intervenants. */
export const CAMP_GOUVERNEMENT = "gouvernement";

/** Intervenants sans groupe ni fonction au Gouvernement (personnalités auditionnées…). */
export const CAMP_AUTRES = "autres";

/** Le sigle, pour les axes, les colonnes étroites et les exports. */
export function sigleCamp(camp: string): string {
    if (camp === CAMP_GOUVERNEMENT) return "Gouvernement";
    return camp === CAMP_AUTRES ? "Autres" : camp;
}
