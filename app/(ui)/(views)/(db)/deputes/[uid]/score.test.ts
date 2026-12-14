import { verdictScore } from "@/app/(ui)/(views)/(db)/deputes/[uid]/score";

describe("score du député", () => {
    it("verdict par tranche de 20 points", () => {
        expect([95, 65, 45, 25, 5, null].map(verdictScore)).toEqual([
            "Très actif", "Actif", "Dans la moyenne", "Peu actif", "Très peu actif", "Pas assez de données",
        ]);
    });
});
