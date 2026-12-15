import { assembleScenarios, assembleScoreBareme, getScoreBaremeUseCase, sortScenariosBareme } from "@/app/domains/deputes/use-cases/get-score-bareme.use-case";
import { IScoreBaremeRepository } from "@/app/domains/deputes/repositories/IScoreBaremeRepository";
import { ScoreThemeRefEntity } from "@/app/domains/deputes/entities/score-classement.entity";
import { ScoreScenarioRefEntity } from "@/app/domains/deputes/entities/score-bareme.entity";

const theme = (id: string, poids: number): ScoreThemeRefEntity => ({ theme: id, libelle: id.toUpperCase(), description: `d ${id}`, unite: "pourcentage", poids });

function makeRepository(overrides: Partial<IScoreBaremeRepository> = {}): IScoreBaremeRepository {
    return {
        getThemes: jest.fn().mockResolvedValue([theme("b", 1), theme("a", 3)]),
        getScenarios: jest.fn().mockResolvedValue([]),
        getPercentiles: jest.fn().mockResolvedValue([]),
        getGroupesReferences: jest.fn().mockResolvedValue([]),
        ...overrides,
    };
}

describe("assembleScoreBareme", () => {
    it("thèmes du plus lourd au plus léger, poids par défaut ramenés en %", () => {
        const bareme = assembleScoreBareme([theme("b", 1), theme("a", 3)], [], [], []);
        expect(bareme.themes).toEqual([
            { id: "a", label: "A", description: "d a", poids: 75 },
            { id: "b", label: "B", description: "d b", poids: 25 },
        ]);
    });

    it("percentiles regroupés par député dans l'ordre des thèmes ; thème sans ligne ou inconnu : ignoré", () => {
        const bareme = assembleScoreBareme(
            [theme("b", 1), theme("a", 3)],
            [
                { acteur_uid: "PA1", groupe_uid: "G1", theme: "b", percentile: 0.5 },
                { acteur_uid: "PA1", groupe_uid: "G1", theme: "a", percentile: null },
                { acteur_uid: "PA2", groupe_uid: null, theme: "b", percentile: 1 },
                { acteur_uid: "PA2", groupe_uid: null, theme: "inconnu", percentile: 0.2 },
            ],
            [{ groupe_uid: "G1", code: "SOC" }],
            []
        );
        expect(bareme.deputes).toEqual([
            { uid: "PA1", groupeUid: "G1", percentiles: [null, 0.5] },
            { uid: "PA2", groupeUid: null, percentiles: [null, 1] },
        ]);
        expect(bareme.groupes).toEqual([{ uid: "G1", code: "SOC" }]);
    });
});

const ligne = (scenario: string, ordre: number, theme: string | null, poids: number | null, par_defaut = false): ScoreScenarioRefEntity =>
    ({ scenario, libelle: scenario.toUpperCase(), description: `d ${scenario}`, ordre, par_defaut, theme, poids });

const THEMES = [
    { id: "votes", label: "V", description: "", poids: 50 },
    { id: "commission", label: "C", description: "", poids: 30 },
    { id: "questions", label: "Q", description: "", poids: 20 },
];

describe("assembleScenarios", () => {
    it("par défaut avec les poids des thèmes, puis les scénarios ramenés en % dans l'ordre, thèmes absents à 0", () => {
        const scenarios = assembleScenarios(THEMES, [
            ligne("presence", 2, "votes", 3),
            ligne("presence", 2, "commission", 1),
            ligne("defaut", 1, null, null, true),
        ]);
        expect(scenarios).toEqual([
            { id: "defaut", label: "DEFAUT", description: "d defaut", parDefaut: true, poids: { votes: 50, commission: 30, questions: 20 } },
            { id: "presence", label: "PRESENCE", description: "d presence", parDefaut: false, poids: { votes: 75, commission: 25, questions: 0 } },
        ]);
    });

    it("écarte un scénario qui cite un thème inactif, sans poids, ou dont les parts ne font pas 100 % au dixième", () => {
        const scenarios = assembleScenarios(THEMES, [
            ligne("defaut", 1, null, null, true),
            ligne("inactif", 2, "rapports", 1),
            ligne("vide", 3, null, null),
            ligne("tiers", 4, "votes", 1),
            ligne("tiers", 4, "commission", 1),
            ligne("tiers", 4, "questions", 1),
            ligne("egalite", 5, "votes", 1),
            ligne("egalite", 5, "commission", 1),
        ]);
        expect(scenarios.map((s) => s.id)).toEqual(["defaut", "egalite"]);
    });

    it("sans scénario par défaut en base, en ajoute un en tête", () => {
        const scenarios = assembleScenarios(THEMES, [ligne("egalite", 1, "votes", 1)]);
        expect(scenarios.map((s) => [s.id, s.parDefaut])).toEqual([["defaut", true], ["egalite", false]]);
        expect(scenarios[0]?.poids).toEqual({ votes: 50, commission: 30, questions: 20 });
    });
});

describe("sortScenariosBareme", () => {
    it("par ordre, puis par id", () => {
        const tries = sortScenariosBareme([{ ordre: 2, scenario: "b" }, { ordre: 1, scenario: "z" }, { ordre: 2, scenario: "a" }]);
        expect(tries.map((s) => s.scenario)).toEqual(["z", "a", "b"]);
    });
});

describe("getScoreBaremeUseCase", () => {
    it("lit les trois sources pour la législature", async () => {
        const repository = makeRepository();
        const result = await getScoreBaremeUseCase(repository, 17);
        expect(repository.getPercentiles).toHaveBeenCalledWith(17);
        expect(repository.getGroupesReferences).toHaveBeenCalledWith(17);
        expect(repository.getScenarios).toHaveBeenCalled();
        expect(result.success).toBe(true);
    });

    it("erreur de base → DB_ERROR", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        const repository = makeRepository({ getPercentiles: jest.fn().mockRejectedValue(new Error("boom")) });
        const result = await getScoreBaremeUseCase(repository, 17);
        expect(result).toEqual({ success: false, error: "DB_ERROR" });
    });
});
