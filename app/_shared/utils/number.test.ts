import { formatNombreFr, formatValue, VALEUR_ABSENTE } from "@/app/_shared/utils/number";

describe("formatNombreFr", () => {
    it("virgule décimale, nombre de décimales borné", () => {
        expect(formatNombreFr(57, { min: 1, max: 1 })).toBe("57,0");
        expect(formatNombreFr(21.64, { max: 1 })).toBe("21,6");
        expect(formatNombreFr(21, { max: 1 })).toBe("21");
    });
});

describe("formatValue", () => {
    it("affiche « — » pour une valeur absente, jamais 0", () => {
        expect(formatValue(null)).toBe(VALEUR_ABSENTE);
        expect(formatValue(undefined, { suffix: "%" })).toBe("—");
        expect(formatValue(Number.NaN)).toBe("—");
    });

    it("garde une vraie valeur 0", () => {
        expect(formatValue(0, { suffix: "%" })).toBe("0%");
    });

    it("formate à la française, une décimale par défaut, puis ajoute le suffixe", () => {
        expect(formatValue(47.53, { suffix: " ans" })).toBe("47,5 ans");
        expect(formatValue(1234)).toBe("1 234");
        expect(formatValue(12.345, { max: 2 })).toBe("12,35");
    });
});
