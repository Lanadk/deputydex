import type { FilterField } from "@/app/(ui)/component-library/_core/filtering/filter-bar.types";
import { LANA_LABELS_FR, type LanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-labels";

type OperatorLabelKey = keyof LanaLabels["filterBar"]["operators"];

/** Opérateurs proposés par type de champ : valeur envoyée au filtre, clé du libellé. */
const OPERATOR_KEYS: Record<FilterField["type"], { value: string; key: OperatorLabelKey }[]> = {
    string: [
        { value: "contains", key: "contains" },
        { value: "startsWith", key: "startsWith" },
        { value: "endsWith", key: "endsWith" },
        { value: "equals", key: "equals" },
    ],
    date: [
        { value: "equals", key: "equals" },
        { value: "gte", key: "after" },
        { value: "lte", key: "before" },
    ],
    number: [
        { value: "equals", key: "equals" },
        { value: "gte", key: "greaterThan" },
        { value: "lte", key: "lessThan" },
    ],
    enum: [{ value: "equals", key: "equals" }],
    select: [{ value: "equals", key: "equals" }],
};

export function operatorsFor(
    type: FilterField["type"],
    labels: LanaLabels["filterBar"]["operators"] = LANA_LABELS_FR.filterBar.operators,
): { value: string; label: string }[] {
    return OPERATOR_KEYS[type].map(({ value, key }) => ({ value, label: labels[key] }));
}
