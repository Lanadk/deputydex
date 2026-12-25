import { METHODOLOGIE_THEMES } from "@/app/(ui)/components/methodologie/methodologie.themes";
import { METHODOLOGIES_A_VENIR } from "@/app/(ui)/components/methodologie/a-venir";
import { GRAPHIQUES } from "@/app/(ui)/components/methodologie/explications";

describe("METHODOLOGIE_THEMES", () => {
    it("a des identifiants de thème uniques", () => {
        const ids = METHODOLOGIE_THEMES.map((theme) => theme.id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it("n'a aucun rayon vide", () => {
        for (const theme of METHODOLOGIE_THEMES) {
            expect([theme.id, [...GRAPHIQUES, ...METHODOLOGIES_A_VENIR].some((m) => m.theme === theme.id)]).toEqual([theme.id, true]);
        }
    });

    it("donne une adresse différente à chaque méthodologie, écrite ou à venir", () => {
        const ids = [...GRAPHIQUES, ...METHODOLOGIES_A_VENIR].map((m) => m.id);
        expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    });

    it("rappelle au moins une règle sur chaque graphique", () => {
        for (const { id, regles } of GRAPHIQUES) expect([id, regles.length > 0]).toEqual([id, true]);
    });
});
