import { assembleClassement, isThemeIdValide, sortClassement, sortThemesClassement } from "@/app/domains/deputes/score-classement";
import { ScoreThemeRefEntity } from "@/app/domains/deputes/entities/score-classement.entity";

type Ligne = { nom: string; rang: number | null; score: number | null };
const ligne = (nom: string, rang: number | null, score: number | null): Ligne => ({ nom, rang, score });
const nom = (l: Ligne) => l.nom;

const themeRef = (theme: string, poids: number, libelle = theme): ScoreThemeRefEntity => ({
    theme, libelle, description: `description ${theme}`, unite: "pourcentage", poids,
});

describe("sortClassement", () => {
    it("classe par rang, les ex æquo par nom, puis les non classés", () => {
        const lignes = [ligne("Durand", null, null), ligne("Martin", 2, 90), ligne("Bernard", 1, 99), ligne("Arnaud", 2, 90)];

        expect(sortClassement(lignes, nom).map(nom)).toEqual(["Bernard", "Arnaud", "Martin", "Durand"]);
    });

    it("range les non classés par score décroissant, les sans score en dernier", () => {
        const lignes = [ligne("Sans score", null, null), ligne("Petit groupe", null, 30), ligne("Classé", 1, 20)];

        expect(sortClassement(lignes, nom).map(nom)).toEqual(["Classé", "Petit groupe", "Sans score"]);
    });

    it("ne modifie pas la liste reçue", () => {
        const lignes = [ligne("B", 2, 1), ligne("A", 1, 2)];
        sortClassement(lignes, nom);
        expect(lignes.map(nom)).toEqual(["B", "A"]);
    });
});

describe("sortThemesClassement", () => {
    it("du plus lourd au plus léger, puis par libellé", () => {
        const themes = sortThemesClassement([themeRef("rapports", 10), themeRef("questions", 10), themeRef("votes_solennels", 20)]);

        expect(themes.map((t) => t.id)).toEqual(["votes_solennels", "questions", "rapports"]);
        expect(themes[0]).toEqual({ id: "votes_solennels", label: "votes_solennels", description: "description votes_solennels", unite: "pourcentage" });
    });
});

describe("assembleClassement", () => {
    const themes = [themeRef("votes_solennels", 20)];

    it("score global : sans unité, effectif = nombre de classés", () => {
        const result = assembleClassement("global", themes, [ligne("B", null, null), ligne("A", 1, 99)], nom);

        if (!result.success) throw new Error("expected success");
        expect(result.data).toMatchObject({ theme: "global", unite: null, effectif: 1 });
        expect(result.data.lignes.map(nom)).toEqual(["A", "B"]);
        expect(result.data.themes.map((t) => t.id)).toEqual(["votes_solennels"]);
    });

    it("thème : unité du thème", () => {
        const result = assembleClassement("votes_solennels", themes, [], nom);

        expect(result).toMatchObject({ success: true, data: { theme: "votes_solennels", unite: "pourcentage", effectif: 0 } });
    });

    it("NOT_FOUND pour un thème inconnu", () => {
        expect(assembleClassement("inconnu", themes, [], nom)).toEqual({ success: false, error: "NOT_FOUND" });
    });
});

describe("isThemeIdValide", () => {
    it.each(["global", "votes_solennels", "theme2"])("accepte %s", (theme) => {
        expect(isThemeIdValide(theme)).toBe(true);
    });

    it.each(["", "Votes", "a-b", "a b", "x".repeat(41)])("refuse %j", (theme) => {
        expect(isThemeIdValide(theme)).toBe(false);
    });
});
