/**
 * Couleur propre à un libellé (catégorie, série, axe) : le consommateur
 * fournit sa propre table de couleurs. `undefined` = palette par défaut.
 */
export type ChartColorByLabel = (label: string) => string | undefined;

/**
 * Couleur de chaque item : sa couleur imposée, sinon celle de son libellé,
 * sinon la palette dans l'ordre des items (comme `colors` passé au chart MUI).
 */
export function withLabelColors<T extends { label: string; color?: string }>(
    items: T[],
    colorByLabel: ChartColorByLabel | undefined,
    palette: readonly string[],
): Array<T & { color: string }> {
    return items.map((item, i) => ({
        ...item,
        color: item.color ?? colorByLabel?.(item.label) ?? palette[i % palette.length] ?? "",
    }));
}
