import { scoreGroupeApercu } from "@/app/(ui)/(views)/(db)/groupes/[code]/score";
import { badgesGroupeApercu } from "@/app/(ui)/(views)/(db)/groupes/[code]/badges";
import { calculerScore } from "@/app/(ui)/(views)/(db)/deputes/[uid]/score";

describe("score du groupe", () => {
    it("aperçu : marqué fictif, poids à 100 %, score cohérent avec ses composantes", () => {
        const apercu = scoreGroupeApercu();
        expect(apercu.apercu).toBe(true);
        expect(apercu.composantes.reduce((s, c) => s + c.poids, 0)).toBe(100);
        expect(apercu.score).toBe(calculerScore(apercu.composantes));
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
