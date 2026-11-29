/**
 * Percentile par interpolation linéaire, comme `percentile_cont` de Postgres.
 * `tries` : valeurs triées par ordre croissant, non vide ; `p` entre 0 et 1.
 */
export function percentile(tries: number[], p: number): number {
    const pos = (tries.length - 1) * p;
    const bas = Math.floor(pos);
    const haut = Math.ceil(pos);
    return tries[bas] + (tries[haut] - tries[bas]) * (pos - bas);
}

/**
 * `valeur` est-elle dans la tête de la distribution (les `part` × 100 % les
 * plus élevés de `valeurs`) ? Une valeur nulle ou absente n'y est jamais.
 */
export function dansLaTete(valeur: number | null | undefined, valeurs: number[], part: number): boolean {
    if (valeur == null || valeur <= 0 || valeurs.length === 0) return false;
    const tries = [...valeurs].sort((a, b) => a - b);
    return valeur >= percentile(tries, 1 - part);
}
