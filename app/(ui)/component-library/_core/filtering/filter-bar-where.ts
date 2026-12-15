export type WhereCondition = { field: string; operator: string; value: unknown };

export function isPlainObject(v: unknown): v is Record<string, unknown> {
    return !!v && typeof v === "object" && !Array.isArray(v);
}

/**
 * Conditions d'un `where` de FilterBarQuery, `{ AND: [...] }` ou une seule
 * condition `{ champ: { opérateur: valeur } }`. Une condition mal formée est ignorée.
 */
export function whereConditions(where: unknown): WhereCondition[] {
    if (!isPlainObject(where)) return [];
    const conditions: unknown[] = Array.isArray(where.AND) ? where.AND : [where];

    return conditions.flatMap((cond) => {
        if (!isPlainObject(cond)) return [];
        const [entry] = Object.entries(cond);
        if (!entry) return [];
        const [field, opObj] = entry;
        if (!isPlainObject(opObj)) return [];
        const [opEntry] = Object.entries(opObj);
        if (!opEntry) return [];
        const [operator, value] = opEntry;
        return [{ field, operator, value }];
    });
}
