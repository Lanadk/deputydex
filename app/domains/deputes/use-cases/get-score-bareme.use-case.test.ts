import { assembleScoreBareme, getScoreBaremeUseCase } from "@/app/domains/deputes/use-cases/get-score-bareme.use-case";
import { IScoreBaremeRepository } from "@/app/domains/deputes/repositories/IScoreBaremeRepository";
import { ScoreThemeRefEntity } from "@/app/domains/deputes/entities/score-classement.entity";

const theme = (id: string, poids: number): ScoreThemeRefEntity => ({ theme: id, libelle: id.toUpperCase(), description: `d ${id}`, unite: "pourcentage", poids });

function makeRepository(overrides: Partial<IScoreBaremeRepository> = {}): IScoreBaremeRepository {
    return {
        getThemes: jest.fn().mockResolvedValue([theme("b", 1), theme("a", 3)]),
        getPercentiles: jest.fn().mockResolvedValue([]),
        getGroupesReferences: jest.fn().mockResolvedValue([]),
        ...overrides,
    };
}

describe("assembleScoreBareme", () => {
    it("thèmes du plus lourd au plus léger, poids par défaut ramenés en %", () => {
        const bareme = assembleScoreBareme([theme("b", 1), theme("a", 3)], [], []);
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
            [{ groupe_uid: "G1", code: "SOC" }]
        );
        expect(bareme.deputes).toEqual([
            { uid: "PA1", groupeUid: "G1", percentiles: [null, 0.5] },
            { uid: "PA2", groupeUid: null, percentiles: [null, 1] },
        ]);
        expect(bareme.groupes).toEqual([{ uid: "G1", code: "SOC" }]);
    });
});

describe("getScoreBaremeUseCase", () => {
    it("lit les trois sources pour la législature", async () => {
        const repository = makeRepository();
        const result = await getScoreBaremeUseCase(repository, 17);
        expect(repository.getPercentiles).toHaveBeenCalledWith(17);
        expect(repository.getGroupesReferences).toHaveBeenCalledWith(17);
        expect(result.success).toBe(true);
    });

    it("erreur de base → DB_ERROR", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        const repository = makeRepository({ getPercentiles: jest.fn().mockRejectedValue(new Error("boom")) });
        const result = await getScoreBaremeUseCase(repository, 17);
        expect(result).toEqual({ success: false, error: "DB_ERROR" });
    });
});
