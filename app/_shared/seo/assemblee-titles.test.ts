import {
    accueilDescription,
    accueilTitle,
    listeDeputesDescription,
    listeDeputesTitle,
} from "@/app/_shared/seo/assemblee-titles";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE } from "@/app/_shared/seo/seo.config";

describe("assemblee-titles", () => {
    it("annonce le nombre de députés dans le titre de la liste", () => {
        expect(listeDeputesTitle(574)).toBe("Les 574 députés français de l'Assemblée nationale");
    });

    it("n'annonce aucun chiffre quand il est inconnu", () => {
        expect(listeDeputesTitle(null)).toBe("Députés");
        expect(listeDeputesDescription(null, null)).not.toMatch(/\d/);
        expect(accueilTitle(null)).toBe(DEFAULT_TITLE);
        expect(accueilDescription(null)).toBe(DEFAULT_DESCRIPTION);
    });

    it("décrit la liste avec effectif et législature", () => {
        const description = listeDeputesDescription(574, 17);
        expect(description).toContain("574 députés français");
        expect(description).toContain("17e législature");
    });

    it("distingue le titre de l'accueil de celui de la liste", () => {
        expect(accueilTitle(574)).toContain("574 députés français");
        expect(accueilTitle(574)).not.toBe(listeDeputesTitle(574));
    });
});
