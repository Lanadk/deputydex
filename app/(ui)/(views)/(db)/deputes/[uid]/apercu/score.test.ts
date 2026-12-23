import { legendeScoreDepute, mentionSansScore } from "@/app/(ui)/(views)/(db)/deputes/[uid]/apercu/score";

describe("score du député", () => {
    it("aucune appréciation du score, seulement la mention de son absence", () => {
        expect([95, 5, null].map(mentionSansScore)).toEqual([undefined, undefined, "Pas assez de données"]);
    });

    it("légende : le pourcentage de députés devancés, avec le barème choisi s'il y en a un", () => {
        expect(legendeScoreDepute(64)).toBe("Devance 64 % des députés de la législature");
        expect(legendeScoreDepute(64, true)).toBe("Devance 64 % des députés de la législature, selon votre barème");
        expect(legendeScoreDepute(null)).toBeUndefined();
    });
});
