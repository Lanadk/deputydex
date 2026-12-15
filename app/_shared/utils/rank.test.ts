import { rankWithTies } from "@/app/_shared/utils/rank";

describe("rankWithTies", () => {
    it("rangs dans l'ordre des valeurs reçues, ex æquo au même rang", () => {
        expect(rankWithTies([0.5, 0.9, 0.1, 0.5])).toEqual([
            { below: 1, rank: 2 },
            { below: 3, rank: 1 },
            { below: 0, rank: 4 },
            { below: 1, rank: 2 },
        ]);
    });

    it("traite le bruit des flottants comme une égalité", () => {
        const [a, b] = rankWithTies([0.1 + 0.2, 0.3]);
        expect(a).toEqual(b);
    });

    it("liste vide", () => {
        expect(rankWithTies([])).toEqual([]);
    });
});
