import { LARGEUR_MIN_COLONNE_LIBRE, largeurMinTable } from "@/app/(ui)/component-library/molecules/table/table-lib";

describe("largeurMinTable", () => {
    it("additionne les largeurs fixes et le plancher de chaque colonne libre", () => {
        expect(largeurMinTable([{ width: 64 }, {}, { width: "80px" }, {}])).toBe(64 + 80 + 2 * LARGEUR_MIN_COLONNE_LIBRE);
    });

    it("compte une largeur dans une autre unité comme une colonne libre", () => {
        expect(largeurMinTable([{ width: "20%" }, { width: "10rem" }])).toBe(2 * LARGEUR_MIN_COLONNE_LIBRE);
    });
});
