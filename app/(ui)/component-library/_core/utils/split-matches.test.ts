import { splitMatches } from "@/app/(ui)/component-library/_core/utils/split-matches";

const surlignes = (text: string, query: string) => splitMatches(text, query).filter((p) => p.match).map((p) => p.text);

describe("splitMatches", () => {
    it("ignore majuscules, accents et apostrophe typographique, et rend le texte d'origine", () => {
        const text = "L’Économie va mal, l'économie repart.";

        expect(surlignes(text, "l'economie")).toEqual(["L’Économie", "l'économie"]);
        expect(splitMatches(text, "economie").map((p) => p.text).join("")).toBe(text);
    });

    it("sans recherche ou sans résultat : le texte entier", () => {
        expect(splitMatches("Bonjour", "  ")).toEqual([{ text: "Bonjour", match: false }]);
        expect(splitMatches("Bonjour", "soir")).toEqual([{ text: "Bonjour", match: false }]);
    });
});
