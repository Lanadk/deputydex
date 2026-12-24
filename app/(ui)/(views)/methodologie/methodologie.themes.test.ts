import { METHODOLOGIE_THEMES } from "@/app/(ui)/(views)/methodologie/methodologie.themes";
import { GRAPHIQUES } from "@/app/(ui)/components/methodologie/explications";

describe("METHODOLOGIE_THEMES", () => {
    it("a des identifiants de thème uniques", () => {
        const ids = METHODOLOGIE_THEMES.map((theme) => theme.id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it("n'a aucun rayon vide", () => {
        for (const theme of METHODOLOGIE_THEMES) {
            expect([theme.id, GRAPHIQUES.some((g) => g.theme === theme.id)]).toEqual([theme.id, true]);
        }
    });

    it("rappelle au moins une règle sur chaque graphique", () => {
        for (const { id, regles } of GRAPHIQUES) expect([id, regles.length > 0]).toEqual([id, true]);
    });
});
