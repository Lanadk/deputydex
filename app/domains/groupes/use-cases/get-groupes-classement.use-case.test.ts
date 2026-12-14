import { getGroupesClassementUseCase } from "@/app/domains/groupes/use-cases/get-groupes-classement.use-case";
import { IGroupesClassementRepository } from "@/app/domains/groupes/repositories/IGroupesClassementRepository";
import { GroupeClassementEntity } from "@/app/domains/groupes/entities/groupe-classement.entity";

const groupe = (code: string, rang: number | null, score: number | null): GroupeClassementEntity => ({
    code, label: `Groupe ${code}`, score, rang, valeur: null, nb_deputes: 20,
});

function makeRepository(overrides: Partial<IGroupesClassementRepository> = {}): IGroupesClassementRepository {
    return {
        getThemes: jest.fn().mockResolvedValue([
            { theme: "commission", libelle: "Commission", description: "d", unite: "pourcentage", poids: 15 },
        ]),
        getClassementGlobal: jest.fn().mockResolvedValue([]),
        getClassementTheme: jest.fn().mockResolvedValue([]),
        ...overrides,
    };
}

describe("getGroupesClassementUseCase", () => {
    it("classe par rang ; un groupe de moins de 15 membres (score sans rang) vient après", async () => {
        const repository = makeRepository({
            getClassementGlobal: jest.fn().mockResolvedValue([groupe("UDR", null, 30), groupe("SOC", 2, 47), groupe("ECOS", 1, 69)]),
        });

        const result = await getGroupesClassementUseCase(repository, 17, "global");

        if (!result.success) throw new Error("expected success");
        expect(result.data.effectif).toBe(2);
        expect(result.data.lignes.map((l) => l.code)).toEqual(["ECOS", "SOC", "UDR"]);
        expect(result.data.lignes[0]).toEqual({ code: "ECOS", label: "Groupe ECOS", score: 69, rang: 1, valeur: null, nbDeputes: 20 });
    });

    it("thème : lit le thème demandé", async () => {
        const repository = makeRepository();

        await getGroupesClassementUseCase(repository, 16, "commission");

        expect(repository.getClassementTheme).toHaveBeenCalledWith(16, "commission");
    });

    it("NOT_FOUND pour un thème inconnu", async () => {
        expect(await getGroupesClassementUseCase(makeRepository(), 17, "inconnu")).toEqual({ success: false, error: "NOT_FOUND" });
    });

    it("DB_ERROR quand le repository échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        const repository = makeRepository({ getThemes: jest.fn().mockRejectedValue(new Error("DB down")) });

        expect(await getGroupesClassementUseCase(repository, 17, "global")).toEqual({ success: false, error: "DB_ERROR" });
    });
});
