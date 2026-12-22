import {
    chiffresClesDescription,
    chiffresClesTitle,
    statistiquesAvanceesDescription,
    statistiquesAvanceesTitle,
    statistiquesDescription,
    statistiquesTitle,
} from "@/app/(ui)/(views)/(db)/statistics/statistics-seo";

describe("statistics-seo", () => {
    it("annonce le nombre de thèmes", () => {
        expect(chiffresClesTitle(12)).toBe("Chiffres clés de l'Assemblée nationale : 12 thèmes");
        expect(chiffresClesDescription(12)).toContain("12 thèmes");
        expect(statistiquesDescription(12)).toContain("12 thèmes");
    });

    it("distingue les trois pages par leur titre", () => {
        const titres = [statistiquesTitle(), chiffresClesTitle(12), statistiquesAvanceesTitle()];
        expect(new Set(titres).size).toBe(3);
    });

    it("garde les descriptions à une longueur raisonnable pour Google", () => {
        for (const description of [statistiquesDescription(12), chiffresClesDescription(12), statistiquesAvanceesDescription()]) {
            expect(description.length).toBeLessThanOrEqual(200);
        }
    });
});