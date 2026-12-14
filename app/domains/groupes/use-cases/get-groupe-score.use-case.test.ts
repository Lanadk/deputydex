import { getGroupeScoreUseCase } from "@/app/domains/groupes/use-cases/get-groupe-score.use-case";
import { IGroupeScoreRepository } from "@/app/domains/groupes/repositories/IGroupeScoreRepository";
import { ScoreThemeEntity } from "@/app/domains/deputes/entities/score-theme.entity";

const theme = (theme: string, poids: number, score: number): ScoreThemeEntity => ({
    theme, libelle: theme, description: `description ${theme}`, unite: "pourcentage", poids,
    valeur: 91, score, rang: 3, effectif: 11,
});

function makeRepository(overrides: Partial<IGroupeScoreRepository> = {}): IGroupeScoreRepository {
    return {
        getScore: jest.fn().mockResolvedValue(null),
        getScoreThemes: jest.fn().mockResolvedValue([]),
        ...overrides,
    };
}

describe("getGroupeScoreUseCase", () => {
    it("renvoie le score médian, le rang du groupe et ses thèmes, du plus lourd au plus léger", async () => {
        const repository = makeRepository({
            getScore: jest.fn().mockResolvedValue({ score: 47, rang: 6, effectif: 11 }),
            getScoreThemes: jest.fn().mockResolvedValue([theme("commission", 15, 50), theme("votes_solennels", 20, 64)]),
        });

        const result = await getGroupeScoreUseCase(repository, "SOC", 17);

        expect(repository.getScore).toHaveBeenCalledWith("SOC", 17);
        expect(repository.getScoreThemes).toHaveBeenCalledWith("SOC", 17);
        if (!result.success) throw new Error("expected success");
        expect(result.data).toMatchObject({ score: 47, rang: 6, effectif: 11 });
        expect(result.data.composantes.map((c) => c.id)).toEqual(["votes_solennels", "commission"]);
    });

    it("score vide quand le groupe n'a pas de ligne (non-inscrits)", async () => {
        const result = await getGroupeScoreUseCase(makeRepository(), "NI", 17);
        expect(result).toEqual({ success: true, data: { score: null, rang: null, effectif: null, composantes: [] } });
    });

    it("DB_ERROR quand le repository échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        const repository = makeRepository({ getScore: jest.fn().mockRejectedValue(new Error("DB down")) });

        expect(await getGroupeScoreUseCase(repository, "SOC", 17)).toEqual({ success: false, error: "DB_ERROR" });
    });
});
