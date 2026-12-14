import { legendeScoreGroupe, scoreGroupeApercu } from "@/app/(ui)/(views)/(db)/groupes/[code]/score";
import { badgesGroupeApercu } from "@/app/(ui)/(views)/(db)/groupes/[code]/badges";

describe("score du groupe", () => {
    it("aperçu : marqué fictif, poids à 100 %, thèmes du plus lourd au plus léger, rangs dans l'effectif", () => {
        const apercu = scoreGroupeApercu();
        expect(apercu.apercu).toBe(true);
        expect(apercu.composantes.reduce((s, c) => s + c.poids, 0)).toBe(100);
        const poids = apercu.composantes.map((c) => c.poids);
        expect(poids).toEqual([...poids].sort((a, b) => b - a));
        for (const c of apercu.composantes) expect(c.rang).toBeLessThanOrEqual(c.effectif!);
    });

    it("légende : score médian et rang parmi les groupes, chacun seulement s'il est connu", () => {
        expect(legendeScoreGroupe(55, "4e sur 11")).toBe("Député médian : mieux que 55 % des députés · 4e sur 11 groupes");
        expect(legendeScoreGroupe(null, "4e sur 11")).toBe("4e sur 11 groupes");
        expect(legendeScoreGroupe(55, null)).toBe("Député médian : mieux que 55 % des députés");
        expect(legendeScoreGroupe(null, null)).toBeUndefined();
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
