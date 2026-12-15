import { calculerScoresDeputes, normaliserPoids, PercentileTheme } from "@/app/domains/deputes/score-personnalise";

const p = (acteurUid: string, theme: string, percentile: number | null, groupeUid: string | null = "G1"): PercentileTheme => ({
    acteurUid, groupeUid, theme, percentile,
});

const parUid = (scores: ReturnType<typeof calculerScoresDeputes>) => Object.fromEntries(scores.map((s) => [s.acteurUid, s]));

describe("normaliserPoids", () => {
    it("ramène les poids en dixièmes de % du total, arrondis au dixième", () => {
        expect(normaliserPoids({ a: 1, b: 2 })).toEqual(new Map([["a", 333], ["b", 667]]));
    });

    it("arrondit un demi-dixième vers le haut, comme ROUND en SQL", () => {
        expect(normaliserPoids({ a: 1, b: 15 }).get("a")).toBe(63); // 6,25 % → 6,3
    });

    it("écarte les poids nuls, négatifs ou non finis", () => {
        expect([...normaliserPoids({ a: 0, b: -3, c: Number.NaN, d: 5 }).keys()]).toEqual(["d"]);
    });

    it("aucun poids positif : aucun thème", () => {
        expect(normaliserPoids({ a: 0 }).size).toBe(0);
    });
});

describe("calculerScoresDeputes", () => {
    it("moyenne pondérée des percentiles, score et rang parmi les classés", () => {
        const scores = parUid(calculerScoresDeputes(
            [p("A", "t1", 1), p("A", "t2", 0), p("B", "t1", 0), p("B", "t2", 1), p("C", "t1", 0.5), p("C", "t2", 0.5)],
            { t1: 3, t2: 1 }
        ));

        expect(scores.A).toMatchObject({ moyenne: 0.75, score: 100, rang: 1, effectif: 3, poidsClasses: 100 });
        expect(scores.C).toMatchObject({ moyenne: 0.5, score: 50, rang: 2 });
        expect(scores.B).toMatchObject({ moyenne: 0.25, score: 0, rang: 3 });
    });

    it("les poids changent le classement", () => {
        const percentiles = [p("A", "t1", 1), p("A", "t2", 0), p("B", "t1", 0), p("B", "t2", 1)];

        expect(parUid(calculerScoresDeputes(percentiles, { t1: 3, t2: 1 })).A?.rang).toBe(1);
        expect(parUid(calculerScoresDeputes(percentiles, { t1: 1, t2: 3 })).A?.rang).toBe(2);
    });

    it("redistribue le poids d'un thème où il n'est pas classé", () => {
        const scores = parUid(calculerScoresDeputes([p("A", "t1", 0.8), p("A", "t2", null), p("A", "t3", 0.4)], { t1: 2, t2: 1, t3: 1 }));

        expect(scores.A).toMatchObject({ poidsClasses: 75, moyenne: expect.closeTo(0.6667, 4) });
    });

    it("non classé sous la moitié du poids total", () => {
        const scores = parUid(calculerScoresDeputes(
            [p("A", "t1", 1), p("A", "t2", null), p("B", "t1", 0.5), p("B", "t2", 0.5)],
            { t1: 1, t2: 3 }
        ));

        expect(scores.A).toMatchObject({ poidsClasses: 25, moyenne: 1, score: null, rang: null, effectif: null });
        expect(scores.B).toMatchObject({ score: 0, rang: 1, effectif: 1 });
    });

    it("exactement la moitié du poids : classé", () => {
        const scores = parUid(calculerScoresDeputes([p("A", "t1", 1), p("A", "t2", null)], { t1: 1, t2: 1 }));

        expect(scores.A).toMatchObject({ poidsClasses: 50, rang: 1 });
    });

    it("sans thème classé : moyenne nulle", () => {
        expect(parUid(calculerScoresDeputes([p("A", "t1", null)], { t1: 1 })).A).toMatchObject({ poidsClasses: 0, moyenne: null, score: null });
    });

    it("ex æquo : même rang et même score", () => {
        const scores = parUid(calculerScoresDeputes([p("A", "t1", 0.2), p("B", "t1", 0.2), p("C", "t1", 0.9)], { t1: 1 }));

        expect(scores.A).toMatchObject({ rang: 2, score: 0 });
        expect(scores.B).toMatchObject({ rang: 2, score: 0 });
        expect(scores.C).toMatchObject({ rang: 1, score: 100 });
    });

    it("ignore les thèmes de poids nul et les députés qui n'ont que ceux-là", () => {
        const scores = calculerScoresDeputes([p("A", "t1", 1), p("A", "t2", 0), p("B", "t2", 1)], { t1: 1, t2: 0 });

        expect(scores.map((s) => s.acteurUid)).toEqual(["A"]);
        expect(scores[0]).toMatchObject({ moyenne: 1, poidsClasses: 100 });
    });

    it("garde le groupe du député", () => {
        expect(calculerScoresDeputes([p("A", "t1", 1, "PO1")], { t1: 1 })[0]?.groupeUid).toBe("PO1");
    });
});
