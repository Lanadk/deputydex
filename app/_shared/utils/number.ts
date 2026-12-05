/**
 * Nombre à la française (virgule décimale, espace des milliers), entre `min`
 * et `max` décimales — ex. `formatNombreFr(57, { min: 1, max: 1 })` → « 57,0 ».
 */
export function formatNombreFr(valeur: number, { min = 0, max }: { min?: number; max: number }): string {
    return valeur.toLocaleString("fr-FR", { minimumFractionDigits: min, maximumFractionDigits: max });
}

/** Affichage d'une valeur absente : jamais « 0 », qui serait une information fausse. */
export const VALEUR_ABSENTE = "—";

/**
 * Valeur numérique à afficher dans une card ou un KPI : `formatNombreFr` suivi
 * de `suffix` (« % », « ans »), ou « — » si la valeur est absente.
 */
export function formatValue(
    valeur: number | null | undefined,
    { suffix = "", max = 1 }: { suffix?: string; max?: number } = {},
): string {
    if (valeur == null || !Number.isFinite(valeur)) return VALEUR_ABSENTE;
    return `${formatNombreFr(valeur, { max })}${suffix}`;
}
