import {
    chiffresClesDescription,
    chiffresClesTitle,
    statistiquesAvanceesDescription,
    libelleStatistiques,
    statistiquesAvanceesTitle,
    statistiquesDescription,
    statistiquesTitle,
} from "@/app/(ui)/(views)/(db)/statistics/statistics-seo";

describe("statistics-seo", () => {
    it("annonce le nombre de thèmes", () => {
        expect(chiffresClesTitle(12)).toBe("Chiffres clés de l'Assemblée nationale : 12 thèmes");
        expect(chiffresClesDescription(12)).toContain("12 thèmes");
        expect(statistiquesDescription(12, 78)).toContain("12 thèmes");
    });

    it("arrondit le nombre de statistiques à la dizaine inférieure, comme l'accueil", () => {
        expect(libelleStatistiques(78)).toBe("plus de 70 statistiques");
        expect(libelleStatistiques(70)).toBe("70 statistiques");
        expect(libelleStatistiques(7)).toBe("7 statistiques");
        expect(libelleStatistiques(1)).toBe("1 statistique");
        expect(statistiquesDescription(12, 78)).toContain("plus de 70 statistiques à explorer");
        expect(statistiquesAvanceesDescription(78)).toContain("plus de 70 statistiques de l'Assemblée");
    });

    it("distingue les trois pages par leur titre", () => {
        const titres = [statistiquesTitle(), chiffresClesTitle(12), statistiquesAvanceesTitle()];
        expect(new Set(titres).size).toBe(3);
    });

    it("garde les descriptions à une longueur raisonnable pour Google", () => {
        for (const description of [statistiquesDescription(12, 78), chiffresClesDescription(12), statistiquesAvanceesDescription(78)]) {
            expect(description.length).toBeLessThanOrEqual(200);
        }
    });
});