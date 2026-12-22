import {
    accueilDescription,
    accueilTitle,
    listeDeputesDescription,
    listeDeputesTitle,
    listeGroupesDescription,
    listeGroupesTitle,
    listeScrutinsDescription,
    listeScrutinsSubtitle,
    listeScrutinsTitle,
    hemicycleDescription,
    hemicycleSubtitle,
    hemicycleTitle,
    legislaturesDescription,
    legislaturesSubtitle,
    legislaturesTitle,
    classementDescription,
    classementTitle,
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

    it("annonce le nombre de groupes, sans chiffre quand il est inconnu", () => {
        expect(listeGroupesTitle(11)).toBe("Les 11 groupes parlementaires de l'Assemblée nationale");
        expect(listeGroupesTitle(null)).toBe("Groupes parlementaires");
        expect(listeGroupesDescription(11)).toContain("Les 11 groupes parlementaires");
        expect(listeGroupesDescription(null)).not.toMatch(/\d/);
    });

    it("annonce le nombre de scrutins, sans chiffre quand il est inconnu", () => {
        expect(listeScrutinsTitle(1234)).toBe("Les 1\u202f234 scrutins de l'Assemblée nationale");
        expect(listeScrutinsTitle(null)).toBe("Scrutins");
        expect(listeScrutinsDescription(1234, 17)).toContain("17e législature");
        expect(listeScrutinsSubtitle(1234)).toContain("1\u202f234 scrutins");
        expect(listeScrutinsSubtitle(null)).not.toMatch(/\d/);
        expect(listeScrutinsSubtitle(null)).toContain("scrutins importants");
    });

    it("annonce députés et groupes sur l'hémicycle, sans chiffre quand ils sont inconnus", () => {
        expect(hemicycleTitle(574)).toContain("les 574 députés siège par siège");
        expect(hemicycleTitle(null)).toBe("L'hémicycle de l'Assemblée nationale");
        expect(hemicycleDescription(574, 11)).toContain("répartis en 11 groupes parlementaires");
        expect(hemicycleSubtitle(574, 11)).toContain("Les 574 députés français");
        expect(hemicycleSubtitle(574, 11)).toContain("mode coalition");
        expect(hemicycleSubtitle(null, null)).not.toMatch(/\d/);
    });

    it("annonce le nombre de législatures, sans chiffre quand il est inconnu", () => {
        expect(legislaturesTitle(4)).toBe("Les 4 législatures couvertes par Députédex");
        expect(legislaturesTitle(null)).toBe("Législatures");
        expect(legislaturesDescription(4)).toContain("les 4 législatures couvertes");
        expect(legislaturesSubtitle(4)).toContain("Les 4 législatures couvertes");
        expect(legislaturesSubtitle(null)).not.toMatch(/\d/);
    });

    it("annonce députés et groupes dans le titre du classement", () => {
        expect(classementTitle(574, 11)).toBe("Classement des 574 députés et des 11 groupes parlementaires");
        expect(classementTitle(null, null)).toBe("Classement");
        expect(classementDescription(574, 11)).toContain("574 députés et les 11 groupes");
        expect(classementDescription(null, null)).not.toMatch(/\d/);
    });
});