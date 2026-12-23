import { decouperDidascalies } from "@/app/domains/debats/didascalies";

describe("decouperDidascalies", () => {
    it("met à part les réactions de l'hémicycle, parenthèses imbriquées comprises", () => {
        const texte = "Nous agissons. (Applaudissements sur les bancs du groupe (RN).) Merci.";

        expect(decouperDidascalies(texte)).toEqual([
            { text: "Nous agissons. ", aside: false },
            { text: "(Applaudissements sur les bancs du groupe (RN).)", aside: true },
            { text: " Merci.", aside: false },
        ]);
    });

    it("garde les autres parenthèses dans le discours", () => {
        expect(decouperDidascalies("L'impôt (sur le revenu) baisse.")).toEqual([{ text: "L'impôt (sur le revenu) baisse.", aside: false }]);
    });
});
