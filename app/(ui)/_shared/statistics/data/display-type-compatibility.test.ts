import { compatibleDisplayTypesFor } from "@/app/(ui)/_shared/statistics/data/display-type-compatibility";

describe("compatibleDisplayTypesFor", () => {
    it("renvoie tous les formats de la forme de donnée sans exclusion", () => {
        expect(compatibleDisplayTypesFor({ dataShape: "distribution" })).toEqual(["bar", "pie", "donut"]);
    });

    it("retire les formats exclus", () => {
        expect(compatibleDisplayTypesFor({ dataShape: "distribution", excludedDisplayTypes: ["pie", "donut"] })).toEqual(["bar"]);
    });

    it("barres empilées seulement si les séries sont les parts d'un même total (stackable)", () => {
        // Ex : présence en séance + présence tous lieux, empilées, dépasseraient 100 %.
        expect(compatibleDisplayTypesFor({ dataShape: "multi-series" })).toEqual(["bar-multi", "line-multi", "line-dashed-multi"]);
        expect(compatibleDisplayTypesFor({ dataShape: "multi-series", stackable: true })).toContain("stacked-bar");
    });

    it("garde la liste complète si l'exclusion retirerait tout", () => {
        expect(compatibleDisplayTypesFor({ dataShape: "points", excludedDisplayTypes: ["scatter"] })).toEqual(["scatter"]);
    });
});
