import { calculerScoresBareme, memeBareme, poidsApplicables, poidsParDefaut } from "@/app/domains/deputes/score-bareme";
import { ScoreBaremeDTO } from "@/app/domains/deputes/dto/score-bareme.dto";

const themes = [
    { id: "a", label: "A", description: "", poids: 60 },
    { id: "b", label: "B", description: "", poids: 40 },
];

const bareme = (deputes: ScoreBaremeDTO["deputes"], groupes: ScoreBaremeDTO["groupes"] = []): ScoreBaremeDTO => ({ themes, scenarios: [], deputes, groupes });

describe("poidsParDefaut", () => {
    it("poids des thèmes par id", () => {
        expect(poidsParDefaut(bareme([]))).toEqual({ a: 60, b: 40 });
    });
});

describe("poidsApplicables", () => {
    it("ramène aux thèmes du barème, un thème absent compte pour 0", () => {
        expect(poidsApplicables(bareme([]), { a: 100 })).toEqual({ a: 100, b: 0 });
    });

    it("null si le total sur les thèmes du barème n'est pas 100", () => {
        expect(poidsApplicables(bareme([]), { a: 50, c: 50 })).toBeNull();
    });
});

describe("memeBareme", () => {
    it("compare thème par thème, absent = 0, au dixième près", () => {
        expect(memeBareme({ a: 60, b: 40 }, { b: 40, a: 60.01 })).toBe(true);
        expect(memeBareme({ a: 100 }, { a: 100, b: 0 })).toBe(true);
        expect(memeBareme({ a: 60, b: 40 }, { a: 40, b: 60 })).toBe(false);
    });
});

describe("calculerScoresBareme", () => {
    it("le barème change le classement des députés", () => {
        const b = bareme([
            { uid: "PA1", groupeUid: null, percentiles: [1, 0] },
            { uid: "PA2", groupeUid: null, percentiles: [0, 1] },
        ]);
        expect(calculerScoresBareme(b, { a: 60, b: 40 }).deputes.get("PA1")).toMatchObject({ score: 100, rang: 1 });
        expect(calculerScoresBareme(b, { a: 40, b: 60 }).deputes.get("PA1")).toMatchObject({ score: 0, rang: 2 });
    });

    it("groupes par code, seulement les groupes référencés", () => {
        const deputes = Array.from({ length: 15 }, (_, i) => ({ uid: `PA${i}`, groupeUid: "G1", percentiles: [i / 14, 0.5] }));
        const b = bareme([...deputes, { uid: "NI1", groupeUid: "GNI", percentiles: [1, 1] }], [{ uid: "G1", code: "SOC" }]);
        const { groupes } = calculerScoresBareme(b, { a: 60, b: 40 });
        expect([...groupes.keys()]).toEqual(["SOC"]);
        expect(groupes.get("SOC")).toMatchObject({ rang: 1, effectif: 1, nbDeputes: 15 });
    });
});
