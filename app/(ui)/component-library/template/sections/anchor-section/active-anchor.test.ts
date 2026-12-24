import { activeAnchor } from "@/app/(ui)/component-library/template/sections/anchor-section/active-anchor";

const positions = (...tops: number[]) => tops.map((top, i) => ({ id: `s${i + 1}`, top, line: 64 }));

describe("activeAnchor", () => {
    it("choisit le dernier titre arrivé en haut de l'écran", () => {
        expect(activeAnchor(positions(-800, 60, 400), "")).toBe("s2");
    });

    it("ne prend pas un titre encore en dessous, même visible", () => {
        expect(activeAnchor(positions(64, 182), "")).toBe("s1");
    });

    it("reste sur la première avant qu'aucune soit atteinte", () => {
        expect(activeAnchor(positions(197, 315), "")).toBe("s1");
    });

    it("côte à côte, garde l'entrée active", () => {
        expect(activeAnchor(positions(64, 64), "")).toBe("s1");
        expect(activeAnchor(positions(64, 64), "s2")).toBe("s2");
    });
});
