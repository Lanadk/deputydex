import { scoreDeputeApercu, verdictScore } from "@/app/(ui)/(views)/(db)/deputes/[uid]/score";

describe("score du député", () => {
    it("aperçu : marqué fictif, poids à 100 %, thèmes du plus lourd au plus léger", () => {
        const apercu = scoreDeputeApercu();
        expect(apercu.apercu).toBe(true);
        expect(apercu.composantes.reduce((s, c) => s + c.poids, 0)).toBe(100);
        const poids = apercu.composantes.map((c) => c.poids);
        expect(poids).toEqual([...poids].sort((a, b) => b - a));
    });

    it("aperçu : un thème sans score n'a ni rang ni valeur", () => {
        for (const c of scoreDeputeApercu().composantes) {
            if (c.score == null) expect([c.rang, c.effectif, c.valeur]).toEqual([null, null, null]);
            else expect(c.rang).toBeLessThanOrEqual(c.effectif!);
        }
    });

    it("verdict par tranche de 20 points", () => {
        expect([95, 65, 45, 25, 5, null].map(verdictScore)).toEqual([
            "Très actif", "Actif", "Dans la moyenne", "Peu actif", "Très peu actif", "Pas assez de données",
        ]);
    });
});
