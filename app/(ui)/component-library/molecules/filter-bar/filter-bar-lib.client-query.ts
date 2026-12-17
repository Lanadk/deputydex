import type { FilterBarQuery } from "@/app/(ui)/component-library/_core/filtering/filter-bar.types";
import { whereConditions } from "@/app/(ui)/component-library/_core/filtering/filter-bar-where";

export type AnyRow = object;

/** Valeur d'un champ désigné par la FilterBar (une chaîne : la ligne n'est pas indexable par son type). */
function fieldValue(row: AnyRow, field: string): unknown {
    return (row as Record<string, unknown>)[field];
}

function getFirstOrderBy(orderBy: FilterBarQuery["orderBy"]) {
    if (!Array.isArray(orderBy) || orderBy.length === 0) return null;
    const rule = orderBy[0];
    const field = Object.keys(rule ?? {})[0];
    if (!field) return null;
    const dir = rule?.[field];
    if (dir !== "asc" && dir !== "desc") return null;
    return { field, dir } as const;
}

function match(rowValue: unknown, operator: string, filterValue: unknown): boolean {
    if (filterValue === undefined || filterValue === null) return true;

    // Champ multi-valué (ex: les deux groupes d'une paire) : la ligne matche
    // si AU MOINS UNE des valeurs matche — "égal à SOC" garde toutes les
    // paires dont SOC fait partie, quel que soit le côté.
    if (Array.isArray(rowValue)) {
        return rowValue.some((v) => match(v, operator, filterValue));
    }

    // Normalisation string (simple)
    const a = rowValue ?? "";
    const b = filterValue;

    const as = String(a).toLowerCase();
    const bs = String(b).toLowerCase();

    switch (operator) {
        case "contains":
            return as.includes(bs);
        case "startsWith":
            return as.startsWith(bs);
        case "endsWith":
            return as.endsWith(bs);
        case "equals":
            return String(a) === String(b);
        case "gte":
            return String(a) >= String(b);
        case "lte":
            return String(a) <= String(b);
        default:
            return true;
    }
}

export function applyFilterBarQueryClient<T extends AnyRow>(rows: T[], query: FilterBarQuery): T[] {
    const conditions = whereConditions(query.where);

    let out = rows;

    // filter
    if (conditions.length > 0) {
        out = out.filter((row) => {
            return conditions.every(({ field, operator, value }) => match(fieldValue(row, field), operator, value));
        });
    }

    // sort (1 regle max)
    const sortRule = getFirstOrderBy(query.orderBy);
    if (sortRule) {
        const { field, dir } = sortRule;
        const factor = dir === "asc" ? 1 : -1;

        out = [...out].sort((ra, rb) => {
            const a = fieldValue(ra, field);
            const b = fieldValue(rb, field);

            // strings / numbers / null
            if (a == null && b == null) return 0;
            if (a == null) return 1;
            if (b == null) return -1;

            if (typeof a === "number" && typeof b === "number") return (a - b) * factor;

            return String(a).localeCompare(String(b), undefined, { sensitivity: "base" }) * factor;
        });
    }

    return out;
}
