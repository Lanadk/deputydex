import { dansLaTete, percentile } from "@/app/_shared/utils/percentile";

describe("percentile", () => {
    it("interpole entre deux valeurs, comme percentile_cont", () => {
        expect(percentile([10, 20, 30, 40], 0.5)).toBe(25);
        expect(percentile([10, 20, 30, 40], 0.9)).toBeCloseTo(37);
        expect(percentile([7], 0.9)).toBe(7);
    });
});

describe("dansLaTete", () => {
    const valeurs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 100];

    it("retient les 10 % les plus élevés", () => {
        expect(dansLaTete(100, valeurs, 0.1)).toBe(true);
        expect(dansLaTete(9, valeurs, 0.1)).toBe(true); // = 90e percentile
        expect(dansLaTete(8, valeurs, 0.1)).toBe(false);
    });

    it("jamais pour une valeur nulle, absente ou une distribution vide", () => {
        expect(dansLaTete(0, [0, 0, 0], 0.1)).toBe(false);
        expect(dansLaTete(null, valeurs, 0.1)).toBe(false);
        expect(dansLaTete(5, [], 0.1)).toBe(false);
    });
});
