import { composantesToBreakdownItems, formatRang, formatValeurScore } from "@/app/(ui)/_shared/adapter/score.adapter";

describe("score.adapter", () => {
    it("valeur brute : taux sans décimale, nombres par période à une décimale", () => {
        expect(formatValeurScore(92.4, "pourcentage")).toBe("92 %");
        expect(formatValeurScore(3.45, "par_mois")).toBe("3,5 par mois");
        expect(formatValeurScore(1, "par_an")).toBe("1 par an");
        expect(formatValeurScore(null, "par_mois")).toBeNull();
    });

    it("rang : « 1er » puis « e », effectif en chiffres français", () => {
        expect(formatRang(1, 577)).toBe("1er sur 577");
        expect(formatRang(45, 1200)).toBe("45e sur 1 200");
        expect(formatRang(null, 577)).toBeNull();
        expect(formatRang(3, null)).toBeNull();
    });

    it("thèmes en lignes de détail : valeur et rang formatés, absents sans donnée", () => {
        const [classe, nonClasse] = composantesToBreakdownItems([
            { label: "Votes solennels", description: "d", poids: 20, score: 72, rang: 162, effectif: 577, valeur: 88, unite: "pourcentage" },
            { label: "Rapports", description: "d", poids: 10, score: null, rang: null, effectif: null, valeur: null, unite: "par_an" },
        ]);

        expect(classe).toEqual({ label: "Votes solennels", description: "d", poids: 20, score: 72, valeur: "88 %", rang: "162e sur 577" });
        expect(nonClasse).toEqual({ label: "Rapports", description: "d", poids: 10, score: null, valeur: undefined, rang: undefined });
    });
});
