import { ALL, countActiveFilters, DEFAULT_FILTERS } from "@/app/(ui)/(views)/(db)/scrutins/scrutins-page.constants";

describe("countActiveFilters", () => {
    it("ne compte rien pour les filtres d'ouverture de la page", () => {
        expect(countActiveFilters(DEFAULT_FILTERS)).toBe(0);
    });

    it("compte chaque filtre qui s'écarte de sa valeur d'ouverture, portée comprise", () => {
        expect(countActiveFilters({ ...DEFAULT_FILTERS, portee: "tous", resultat: "adopte" })).toBe(2);
    });

    it("ne compte pas un filtre revenu à sa valeur d'ouverture", () => {
        expect(countActiveFilters({ ...DEFAULT_FILTERS, type: ALL })).toBe(0);
    });
});
