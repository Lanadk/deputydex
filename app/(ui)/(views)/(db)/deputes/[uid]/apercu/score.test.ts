import { legendeScoreDepute, verdictScore } from "@/app/(ui)/(views)/(db)/deputes/[uid]/apercu/score";

describe("score du député", () => {
    it("verdict par tranche de 20 points", () => {
        expect([95, 65, 45, 25, 5, null].map(verdictScore)).toEqual([
            "Très actif", "Actif", "Dans la moyenne", "Peu actif", "Très peu actif", "Pas assez de données",
        ]);
    });

    it("légende : le pourcentage de députés devancés, avec le barème choisi s'il y en a un", () => {
        expect(legendeScoreDepute(64)).toBe("Devance 64 % des députés de la législature");
        expect(legendeScoreDepute(64, true)).toBe("Devance 64 % des députés de la législature, selon votre barème");
        expect(legendeScoreDepute(null)).toBeUndefined();
    });
});
