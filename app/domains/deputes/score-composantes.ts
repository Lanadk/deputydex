/**
 * Ordre des thèmes d'un score (député ou groupe) : du plus lourd au plus
 * léger, puis par libellé. Ne modifie pas la liste reçue.
 */
export function sortComposantesParPoids<T extends { poids: number; label: string }>(composantes: readonly T[]): T[] {
    return [...composantes].sort((a, b) => b.poids - a.poids || a.label.localeCompare(b.label, "fr"));
}
