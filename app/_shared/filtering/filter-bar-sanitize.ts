import type { FilterBarQuery } from "@/app/_shared/filtering/filter-bar.types";
import { isPlainObject, whereConditions } from "@/app/_shared/filtering/filter-bar-where";

const DEFAULT_ALLOWED_OPERATORS = new Set([
    "contains",
    "startsWith",
    "endsWith",
    "equals",
    "gte",
    "lte",
]);

export type SanitizeFilterBarOptions = {
    allowedFilterFields: string[];
    allowedSortFields: string[];
    allowedOperators?: string[]; // optionnel
};

/**
 * Sanitize un FilterBarQuery pour un usage serveur (Prisma):
 * - whitelist champs
 * - whitelist opérateurs
 * - ignore tout ce qui n'est pas autorisé
 */
export function sanitizeFilterBarQuery(
    query: FilterBarQuery,
    opts: SanitizeFilterBarOptions
): FilterBarQuery {
    const allowedFilterFields = new Set(opts.allowedFilterFields);
    const allowedSortFields = new Set(opts.allowedSortFields);
    const allowedOperators = opts.allowedOperators
        ? new Set(opts.allowedOperators)
        : DEFAULT_ALLOWED_OPERATORS;

    const orderBy = sanitizeOrderBy(query.orderBy, allowedSortFields);
    const where = sanitizeWhere(query.where, allowedFilterFields, allowedOperators);

    return { orderBy, where };
}

function sanitizeOrderBy(
    orderBy: FilterBarQuery["orderBy"],
    allowedSortFields: Set<string>
) {
    if (!Array.isArray(orderBy)) return [];

    return orderBy
        .map((rule) => {
            if (!isPlainObject(rule)) return null;

            const [entry] = Object.entries(rule);
            if (!entry) return null;
            const [field, dir] = entry;

            if (!allowedSortFields.has(field)) return null;
            if (dir !== "asc" && dir !== "desc") return null;

            return { [field]: dir };
        })
        .filter(Boolean) as Record<string, "asc" | "desc">[];
}

function sanitizeWhere(
    where: FilterBarQuery["where"],
    allowedFilterFields: Set<string>,
    allowedOperators: Set<string>
): FilterBarQuery["where"] {
    const sanitized = whereConditions(where)
        .filter(({ field, operator }) => allowedFilterFields.has(field) && allowedOperators.has(operator))
        .map(({ field, operator, value }) => ({ [field]: { [operator]: value } }));

    const [only, ...rest] = sanitized;
    if (!only) return {};
    if (rest.length === 0) return only;
    return { AND: sanitized };
}