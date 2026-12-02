import { initialRadarSelection, toggleRadarSelection } from "@/app/(ui)/component-library/molecules/chart/radar-chart/radar-chart-lib.helpers";

describe("toggleRadarSelection", () => {
    it("ajoute une série non cochée", () => {
        expect(toggleRadarSelection(["A"], "B", 3)).toEqual(["A", "B"]);
    });

    it("retire une série cochée", () => {
        expect(toggleRadarSelection(["A", "B"], "A", 3)).toEqual(["B"]);
    });

    it("garde toujours au moins une série", () => {
        expect(toggleRadarSelection(["A"], "A", 3)).toEqual(["A"]);
    });

    it("au-delà du maximum, la plus ancienne sélection cède sa place", () => {
        expect(toggleRadarSelection(["A", "B", "C"], "D", 3)).toEqual(["B", "C", "D"]);
    });

    it("avec un maximum de 1, remplace la série affichée", () => {
        expect(toggleRadarSelection(["A"], "B", 1)).toEqual(["B"]);
    });
});

describe("initialRadarSelection", () => {
    it("garde les ids demandés qui existent", () => {
        expect(initialRadarSelection(["A", "B", "C"], ["C", "X"], 3)).toEqual(["C"]);
    });

    it("retombe sur la première série sans id valide", () => {
        expect(initialRadarSelection(["A", "B"], ["X"], 3)).toEqual(["A"]);
        expect(initialRadarSelection(["A", "B"], undefined, 3)).toEqual(["A"]);
    });

    it("tronque au maximum", () => {
        expect(initialRadarSelection(["A", "B", "C"], ["A", "B", "C"], 2)).toEqual(["A", "B"]);
    });

    it("vide sans série", () => {
        expect(initialRadarSelection([], ["A"], 3)).toEqual([]);
    });
});
