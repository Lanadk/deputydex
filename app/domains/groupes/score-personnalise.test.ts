import { calculerScoresGroupes, mediane, ScoreMembre, SEUIL_MEMBRES_CLASSEMENT } from "@/app/domains/groupes/score-personnalise";

const membres = (groupeUid: string | null, scores: (number | null)[]): ScoreMembre[] => scores.map((score) => ({ groupeUid, score }));
const nClasses = (groupeUid: string, score: number, n = SEUIL_MEMBRES_CLASSEMENT) => membres(groupeUid, Array<number>(n).fill(score));

describe("mediane", () => {
    it.each([
        [[3, 1, 2], 2],
        [[4, 1, 3, 2], 2.5],
        [[7], 7],
        [[], null],
    ])("%j → %p", (valeurs, attendu) => {
        expect(mediane(valeurs)).toBe(attendu);
    });
});

describe("calculerScoresGroupes", () => {
    it("médiane des membres classés, arrondie à l'entier inférieur, et rang", () => {
        const groupes = calculerScoresGroupes([...membres("A", [10, 21, null, ...Array<number>(13).fill(60)]), ...nClasses("B", 80)]);

        expect(groupes).toEqual([
            { groupeUid: "A", score: 60, rang: 2, effectif: 2, nbDeputes: 15 },
            { groupeUid: "B", score: 80, rang: 1, effectif: 2, nbDeputes: 15 },
        ]);
    });

    it("médiane d'un nombre pair : arrondie à l'entier inférieur, classée sur sa valeur exacte", () => {
        const groupes = calculerScoresGroupes([
            ...membres("A", [...Array<number>(8).fill(40), ...Array<number>(8).fill(41)]),
            ...nClasses("B", 40),
        ]);

        expect(groupes.map((g) => [g.groupeUid, g.score, g.rang])).toEqual([["A", 40, 1], ["B", 40, 2]]);
    });

    it("moins de 15 membres (classés ou non) : score sans rang", () => {
        const groupes = calculerScoresGroupes([...nClasses("A", 50, SEUIL_MEMBRES_CLASSEMENT - 1), ...nClasses("B", 30)]);

        expect(groupes[0]).toEqual({ groupeUid: "A", score: 50, rang: null, effectif: null, nbDeputes: 14 });
        expect(groupes[1]).toMatchObject({ rang: 1, effectif: 1 });
    });

    it("les membres non classés comptent dans le seuil de 15", () => {
        const [groupe] = calculerScoresGroupes(membres("A", [70, ...Array<null>(14).fill(null)]));

        expect(groupe).toMatchObject({ score: 70, rang: 1, nbDeputes: 1 });
    });

    it("aucun membre classé : ni score ni rang", () => {
        expect(calculerScoresGroupes(membres("A", Array<null>(20).fill(null)))).toEqual([
            { groupeUid: "A", score: null, rang: null, effectif: null, nbDeputes: 0 },
        ]);
    });

    it("ignore les députés sans groupe", () => {
        expect(calculerScoresGroupes(membres(null, [50]))).toEqual([]);
    });
});
