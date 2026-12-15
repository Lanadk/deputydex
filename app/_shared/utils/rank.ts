/** Écart sous lequel deux valeurs sont ex æquo : absorbe le bruit des flottants. */
const TOLERANCE = 1e-9;

export type RankWithTies = {
    /** Nombre de valeurs strictement inférieures : `RANK() OVER (ORDER BY v) - 1` en SQL. */
    below: number;
    /** 1 + nombre de valeurs strictement supérieures : `RANK() OVER (ORDER BY v DESC)` en SQL. */
    rank: number;
};

/** Premier indice de `sorted` (croissant) dont la valeur n'est pas `< x`. */
function lowerBound(sorted: readonly number[], x: number): number {
    let lo = 0;
    let hi = sorted.length;
    while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if ((sorted[mid] ?? Infinity) < x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

/** Premier indice de `sorted` (croissant) dont la valeur est `> x`. */
function upperBound(sorted: readonly number[], x: number): number {
    let lo = 0;
    let hi = sorted.length;
    while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if ((sorted[mid] ?? Infinity) <= x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

/**
 * Rangs façon `RANK()` SQL, dans l'ordre des valeurs reçues : les ex æquo
 * partagent le même rang. Deux valeurs à moins de 1e-9 l'une de l'autre sont
 * ex æquo, pour retrouver les égalités exactes d'un calcul en `numeric`.
 */
export function rankWithTies(values: readonly number[]): RankWithTies[] {
    const sorted = [...values].sort((a, b) => a - b);
    return values.map((v) => ({
        below: lowerBound(sorted, v - TOLERANCE),
        rank: sorted.length - upperBound(sorted, v + TOLERANCE) + 1,
    }));
}
