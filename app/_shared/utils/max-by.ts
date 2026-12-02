/** Élément au plus grand `score` (le premier en cas d'égalité) ; `undefined` sur une liste vide. */
export function maxBy<T>(items: readonly T[], score: (item: T) => number): T | undefined {
    const [premier, ...autres] = items;
    if (premier === undefined) return undefined;
    return autres.reduce((meilleur, item) => (score(item) > score(meilleur) ? item : meilleur), premier);
}

/** Élément au plus petit `score` (le premier en cas d'égalité) ; `undefined` sur une liste vide. */
export function minBy<T>(items: readonly T[], score: (item: T) => number): T | undefined {
    return maxBy(items, (item) => -score(item));
}