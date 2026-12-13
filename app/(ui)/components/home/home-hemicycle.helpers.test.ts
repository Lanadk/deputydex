import { groupesGaucheDroite, plusGrandsGroupes } from "@/app/(ui)/components/home/home-hemicycle.helpers";

describe("groupesGaucheDroite", () => {
    it("groupes de la gauche vers la droite, sans groupe vide", () => {
        const groupes = groupesGaucheDroite([
            { code: "RN", sieges: 3 },
            { code: "LFI-NFP", sieges: 2 },
            { code: "VIDE", sieges: 0 },
        ]);

        expect(groupes.map((g) => g.code)).toEqual(["LFI-NFP", "RN"]);
    });
});

describe("plusGrandsGroupes", () => {
    it("les n plus grands, du plus grand au plus petit, sans groupe vide", () => {
        const groupes = [
            { code: "RN", sieges: 120 },
            { code: "LFI-NFP", sieges: 71 },
            { code: "EPR", sieges: 91 },
            { code: "VIDE", sieges: 0 },
        ];

        expect(plusGrandsGroupes(groupes, 2).map((g) => g.code)).toEqual(["RN", "EPR"]);
        expect(plusGrandsGroupes(groupes, 9)).toHaveLength(3);
    });
});
