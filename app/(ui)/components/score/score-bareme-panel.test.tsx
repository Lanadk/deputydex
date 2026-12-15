import { scenariosDuBareme } from "@/app/(ui)/components/score/score-bareme-panel";
import { ScoreBaremeDTO } from "@/app/domains/deputes/dto/score-bareme.dto";

const theme = (id: string, poids: number) => ({ id, label: id, description: "", poids });

describe("scenariosDuBareme", () => {
    it("barème par défaut d'abord, scénarios dont tous les thèmes existent, puis tout à égalité", () => {
        const bareme: ScoreBaremeDTO = {
            themes: [theme("votes_solennels", 50), theme("scrutins_ordinaires", 25), theme("commission", 25), theme("questions", 0)],
            deputes: [],
            groupes: [],
        };
        const scenarios = scenariosDuBareme(bareme);
        expect(scenarios.map((s) => s.id)).toEqual(["defaut", "presence", "egalite"]);
        expect(scenarios[0]?.poids).toEqual({ votes_solennels: 50, scrutins_ordinaires: 25, commission: 25, questions: 0 });
        expect(scenarios[1]?.poids).toEqual({ votes_solennels: 40, scrutins_ordinaires: 30, commission: 30, questions: 0 });
        expect(scenarios[2]?.poids).toEqual({ votes_solennels: 25, scrutins_ordinaires: 25, commission: 25, questions: 25 });
    });

    it("pas de « tout à égalité » si la part ne tombe pas juste au dixième", () => {
        const bareme: ScoreBaremeDTO = { themes: [theme("a", 40), theme("b", 30), theme("c", 30)], deputes: [], groupes: [] };
        expect(scenariosDuBareme(bareme).map((s) => s.id)).toEqual(["defaut"]);
    });
});
