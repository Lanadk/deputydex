import { activeAnchor } from "@/app/(ui)/component-library/template/sections/anchor-section/active-anchor";

const positions = (...tops: number[]) => tops.map((top, i) => ({ id: `s${i + 1}`, top }));
const etat = { viewport: 1000, scrolled: 500, remaining: 5000, current: "" };

describe("activeAnchor", () => {
    it("choisit la dernière entrée passée sous la ligne de lecture", () => {
        expect(activeAnchor(positions(-800, 100, 600), etat)).toBe("s2");
    });

    it("garde une longue entrée dont le début est loin au-dessus", () => {
        expect(activeAnchor(positions(-3000, 900), etat)).toBe("s1");
    });

    it("reste sur la première avant qu'aucune soit atteinte", () => {
        expect(activeAnchor(positions(500, 900), { ...etat, scrolled: 0 })).toBe("s1");
    });

    it("atteint les dernières entrées en bas de page", () => {
        expect(activeAnchor(positions(-500, 500, 800), { ...etat, remaining: 0 })).toBe("s3");
    });

    it("ne descend pas la ligne en haut d'une page courte", () => {
        expect(activeAnchor(positions(100, 800), { ...etat, scrolled: 0, remaining: 0 })).toBe("s1");
    });

    it("côte à côte, garde l'entrée active", () => {
        expect(activeAnchor(positions(100, 100), etat)).toBe("s1");
        expect(activeAnchor(positions(100, 100), { ...etat, current: "s2" })).toBe("s2");
    });
});
