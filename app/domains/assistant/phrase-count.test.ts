import { countPhrase, excerpt } from "@/app/domains/assistant/phrase-count";

describe("countPhrase", () => {
    it.each([
        ["À la Saint-Glinglin ! Oui, à la saint glinglin.", "saint glinglin", 2],
        ["C’est faux, c'est faux.", "c'est faux", 2],
        ["non non non", "non", 3],
        ["Le pouvoir et vivre", "pouvoir de vivre", 0],
        ["Les menteurs", "menteur", 0],
        ["Un texte", "", 0],
    ])("compte dans « %s » l'expression « %s »", (text, phrase, times) => {
        expect(countPhrase(text, phrase)).toBe(times);
    });
});

describe("excerpt", () => {
    it("entoure le passage cherché", () => {
        const text = `${"avant ".repeat(200)}la cible${" après".repeat(200)}`;
        expect(excerpt(text, "la cible", 60)).toMatch(/^….*la cible.*…$/);
    });

    it("rend un texte court tel quel", () => {
        expect(excerpt("Très bien !", "bien")).toBe("Très bien !");
    });
});
