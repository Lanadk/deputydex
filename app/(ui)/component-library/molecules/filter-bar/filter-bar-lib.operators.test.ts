import { operatorsFor } from "@/app/(ui)/component-library/molecules/filter-bar/filter-bar-lib.operators";
import { LANA_LABELS_EN } from "@/app/(ui)/component-library/_core/i18n/lana-labels";

describe("operatorsFor", () => {
    it("libellés français par défaut, valeurs envoyées au filtre", () => {
        expect(operatorsFor("string")).toEqual([
            { value: "contains", label: "contient" },
            { value: "startsWith", label: "commence par" },
            { value: "endsWith", label: "finit par" },
            { value: "equals", label: "égal à" },
        ]);
        expect(operatorsFor("date")).toEqual([
            { value: "equals", label: "égal à" },
            { value: "gte", label: "après le" },
            { value: "lte", label: "avant le" },
        ]);
        expect(operatorsFor("number")).toEqual([
            { value: "equals", label: "égal à" },
            { value: "gte", label: "supérieur à" },
            { value: "lte", label: "inférieur à" },
        ]);
        expect(operatorsFor("enum")).toEqual([{ value: "equals", label: "égal à" }]);
        expect(operatorsFor("select")).toEqual([{ value: "equals", label: "égal à" }]);
    });

    it("libellés fournis", () => {
        expect(operatorsFor("number", LANA_LABELS_EN.filterBar.operators).map((o) => o.label))
            .toEqual(["equals", "greater than", "less than"]);
    });
});
