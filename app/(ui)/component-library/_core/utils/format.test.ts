import { formatJour, formatNombre, initiales } from "./format";

describe("formatNombre", () => {
    it("formate en fr-FR par défaut", () => {
        expect(formatNombre(1234.5, { max: 1 })).toBe("1 234,5");
    });

    it("suit la locale demandée", () => {
        expect(formatNombre(1234.5, { max: 1, locale: "en-US" })).toBe("1,234.5");
    });
});

describe("formatJour", () => {
    it("formate un jour ISO sans glisser selon le fuseau", () => {
        expect(formatJour("2024-07-18T00:00:00.000Z")).toBe("18/07/2024");
    });

    it("suit la locale demandée", () => {
        expect(formatJour("2024-07-18", "en-US")).toBe("7/18/2024");
    });
});

describe("initiales", () => {
    it("prend le premier et le dernier mot", () => {
        expect(initiales("Zoé Martin-Dubois")).toBe("ZM");
    });

    it("prend deux lettres d'un nom en un seul mot", () => {
        expect(initiales("lana")).toBe("LA");
    });

    it("renvoie une chaîne vide pour un nom vide", () => {
        expect(initiales("   ")).toBe("");
    });
});
