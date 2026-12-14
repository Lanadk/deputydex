import { getDeputesClassementUseCase } from "@/app/domains/deputes/use-cases/get-deputes-classement.use-case";
import { IDeputesClassementRepository } from "@/app/domains/deputes/repositories/IDeputesClassementRepository";
import { DeputeClassementEntity } from "@/app/domains/deputes/entities/score-classement.entity";

const depute = (uid: string, nom: string, rang: number | null, score: number | null, valeur: number | null = null): DeputeClassementEntity => ({
    uid, prenom: "Jean", nom, photo_path: null, groupe_code: "SOC", groupe_label: "Socialistes", score, rang, valeur,
});

function makeRepository(overrides: Partial<IDeputesClassementRepository> = {}): IDeputesClassementRepository {
    return {
        getThemes: jest.fn().mockResolvedValue([
            { theme: "votes_solennels", libelle: "Votes solennels", description: "d", unite: "pourcentage", poids: 20 },
        ]),
        getClassementGlobal: jest.fn().mockResolvedValue([]),
        getClassementTheme: jest.fn().mockResolvedValue([]),
        ...overrides,
    };
}

describe("getDeputesClassementUseCase", () => {
    it("score global : lit agg_deputes_score et classe par rang, non classés à la fin", async () => {
        const repository = makeRepository({
            getClassementGlobal: jest.fn().mockResolvedValue([depute("PA3", "Petit", null, null), depute("PA2", "Martin", 2, 90), depute("PA1", "Durand", 1, 99)]),
        });

        const result = await getDeputesClassementUseCase(repository, 17, "global");

        expect(repository.getClassementGlobal).toHaveBeenCalledWith(17);
        expect(repository.getClassementTheme).not.toHaveBeenCalled();
        if (!result.success) throw new Error("expected success");
        expect(result.data).toMatchObject({ theme: "global", unite: null, effectif: 2 });
        expect(result.data.lignes.map((l) => l.uid)).toEqual(["PA1", "PA2", "PA3"]);
        expect(result.data.lignes[0]).toEqual({
            uid: "PA1", prenom: "Jean", nom: "Durand", photoPath: null, groupeCode: "SOC", groupeLabel: "Socialistes", score: 99, rang: 1, valeur: null,
        });
    });

    it("thème : lit le thème demandé, avec sa valeur et son unité", async () => {
        const repository = makeRepository({ getClassementTheme: jest.fn().mockResolvedValue([depute("PA1", "Durand", 1, 97, 100)]) });

        const result = await getDeputesClassementUseCase(repository, 17, "votes_solennels");

        expect(repository.getClassementTheme).toHaveBeenCalledWith(17, "votes_solennels");
        expect(result).toMatchObject({ success: true, data: { unite: "pourcentage", lignes: [{ valeur: 100 }] } });
    });

    it("NOT_FOUND pour un thème inconnu", async () => {
        expect(await getDeputesClassementUseCase(makeRepository(), 17, "inconnu")).toEqual({ success: false, error: "NOT_FOUND" });
    });

    it("DB_ERROR quand le repository échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        const repository = makeRepository({ getClassementGlobal: jest.fn().mockRejectedValue(new Error("DB down")) });

        expect(await getDeputesClassementUseCase(repository, 17, "global")).toEqual({ success: false, error: "DB_ERROR" });
    });
});
