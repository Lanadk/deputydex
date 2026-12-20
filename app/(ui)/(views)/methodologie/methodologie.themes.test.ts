import { METHODOLOGIE_THEMES } from "@/app/(ui)/(views)/methodologie/methodologie.themes";

describe("METHODOLOGIE_THEMES", () => {
    it("a des identifiants de thème uniques", () => {
        const ids = METHODOLOGIE_THEMES.map((theme) => theme.id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it("a des identifiants de fiche uniques sur toute la page (ancres)", () => {
        const ids = METHODOLOGIE_THEMES.flatMap((theme) => theme.fiches.map((fiche) => `${theme.id}-${fiche.id}`));
        expect(new Set(ids).size).toBe(ids.length);
    });

    it("n'a aucun thème vide", () => {
        for (const theme of METHODOLOGIE_THEMES) expect(theme.fiches.length).toBeGreaterThan(0);
    });
});
