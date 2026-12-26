import { toParitePoints } from "./vue-ensemble.sections";

describe("courbe de la part des femmes", () => {
    it("étiquette chaque point par son mois", () => {
        const parite = { isOver: true, averagePercent: 40.2, points: [{ date: "2017-06-21", percent: 38.8 }] };

        expect(toParitePoints(parite)).toEqual([{ label: "juin 2017", value: 38.8 }]);
    });

    it("est vide sans données", () => {
        expect(toParitePoints(null)).toEqual([]);
    });
});