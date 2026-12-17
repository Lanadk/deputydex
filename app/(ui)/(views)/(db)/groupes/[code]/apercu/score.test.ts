import { legendeScoreGroupe, libelleRangGroupe } from "@/app/(ui)/(views)/(db)/groupes/[code]/apercu/score";
import { badgesGroupeApercu } from "@/app/(ui)/(views)/(db)/groupes/[code]/apercu/badges";

describe("score du groupe", () => {
    it("légende : le score du député médian, seulement s'il est connu", () => {
        expect(legendeScoreGroupe(55)).toBe("Député médian : devance 55 % des députés");
        expect(legendeScoreGroupe(55, true)).toBe("Député médian : devance 55 % des députés, selon votre barème");
        expect(legendeScoreGroupe(null)).toBeUndefined();
    });

    it("rang du lien vers le classement : parmi les groupes, null sans rang", () => {
        expect(libelleRangGroupe("4e sur 11")).toBe("4e sur 11 groupes");
        expect(libelleRangGroupe(null)).toBeNull();
    });
});

describe("badges du groupe", () => {
    it("aperçu : ids uniques, un badge obtenu a sa date, un non obtenu n'en a pas", () => {
        const badges = badgesGroupeApercu();
        expect(new Set(badges.map((b) => b.id)).size).toBe(badges.length);
        for (const b of badges) {
            if (b.locked) expect(b.earnedOn).toBeUndefined();
            else expect(b.earnedOn).toBeTruthy();
        }
    });
});
