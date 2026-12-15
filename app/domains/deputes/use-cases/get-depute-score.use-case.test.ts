import { getDeputeScoreUseCase } from "@/app/domains/deputes/use-cases/get-depute-score.use-case";
import { IDeputeScoreRepository } from "@/app/domains/deputes/repositories/IDeputeScoreRepository";
import { ScoreThemeEntity } from "@/app/domains/deputes/entities/score-theme.entity";

const theme = (theme: string, poids: number, score: number | null): ScoreThemeEntity => ({
    theme, libelle: theme, description: `description ${theme}`, unite: "par_mois", poids,
    valeur: score == null ? null : 1.5, score, rang: score == null ? null : 10, effectif: score == null ? null : 577,
});

function makeRepository(overrides: Partial<IDeputeScoreRepository> = {}): IDeputeScoreRepository {
    return {
        getScore: jest.fn().mockResolvedValue(null),
        getScoreThemes: jest.fn().mockResolvedValue([]),
        aPresideAssemblee: jest.fn().mockResolvedValue(false),
        ...overrides,
    };
}

describe("getDeputeScoreUseCase", () => {
    it("renvoie le score et ses thèmes, du plus lourd au plus léger", async () => {
        const repository = makeRepository({
            getScore: jest.fn().mockResolvedValue({ score: 68, rang: 186, effectif: 577 }),
            getScoreThemes: jest.fn().mockResolvedValue([theme("questions", 10, 62), theme("votes_solennels", 20, 81), theme("rapports", 10, null)]),
        });

        const result = await getDeputeScoreUseCase(repository, "PA1", 17);

        expect(repository.getScore).toHaveBeenCalledWith("PA1", 17);
        expect(repository.getScoreThemes).toHaveBeenCalledWith("PA1", 17);
        if (!result.success) throw new Error("expected success");
        expect(result.data).toMatchObject({ score: 68, rang: 186, effectif: 577 });
        expect(result.data.composantes.map((c) => c.id)).toEqual(["votes_solennels", "questions", "rapports"]);
        expect(result.data.composantes[0]).toEqual({
            id: "votes_solennels", label: "votes_solennels", description: "description votes_solennels",
            poids: 20, score: 81, rang: 10, effectif: 577, valeur: 1.5, unite: "par_mois",
        });
    });

    it("score vide quand le député n'a pas de ligne sur la législature", async () => {
        const result = await getDeputeScoreUseCase(makeRepository(), "PA1", 17);
        expect(result).toEqual({ success: true, data: { score: null, rang: null, effectif: null, composantes: [], presideAssemblee: false } });
    });

    it("signale la présidence de l'Assemblée, qui n'a pas de score", async () => {
        const repository = makeRepository({ aPresideAssemblee: jest.fn().mockResolvedValue(true) });

        const result = await getDeputeScoreUseCase(repository, "PA1", 17);

        expect(repository.aPresideAssemblee).toHaveBeenCalledWith("PA1", 17);
        expect(result).toEqual({ success: true, data: { score: null, rang: null, effectif: null, composantes: [], presideAssemblee: true } });
    });

    it("DB_ERROR quand le repository échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        const repository = makeRepository({ getScoreThemes: jest.fn().mockRejectedValue(new Error("DB down")) });

        expect(await getDeputeScoreUseCase(repository, "PA1", 17)).toEqual({ success: false, error: "DB_ERROR" });
    });
});
