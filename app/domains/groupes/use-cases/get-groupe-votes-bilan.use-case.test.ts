import { getGroupesVotesBilanUseCase, getGroupeVotesBilanUseCase } from "@/app/domains/groupes/use-cases/get-groupe-votes-bilan.use-case";
import { IGroupeVotesBilanRepository } from "@/app/domains/groupes/repositories/IGroupeVotesBilanRepository";
import { GroupeVotesBilanEntity } from "@/app/domains/groupes/entities/groupe-votes-bilan.entity";

const ligne = (groupe_code: string, groupe_label: string | null = null): GroupeVotesBilanEntity => ({
    groupe_code, groupe_label,
    nb_scrutins: 10040, nb_scrutins_participes: 9958,
    nb_pour: 83508, nb_contre: 81976, nb_abstentions: 11450, nb_non_votants: 0, nb_absents: 502500,
});

function makeRepository(overrides: Partial<IGroupeVotesBilanRepository> = {}): IGroupeVotesBilanRepository {
    return {
        getBilan: jest.fn().mockResolvedValue(null),
        getBilanParGroupe: jest.fn().mockResolvedValue([]),
        ...overrides,
    };
}

describe("getGroupeVotesBilanUseCase", () => {
    it("renvoie le bilan du groupe en DTO", async () => {
        const repository = makeRepository({ getBilan: jest.fn().mockResolvedValue(ligne("SOC", "Socialistes et apparentés")) });

        const result = await getGroupeVotesBilanUseCase(repository, "SOC", 17);

        expect(repository.getBilan).toHaveBeenCalledWith("SOC", 17);
        expect(result).toEqual({
            success: true,
            data: {
                groupeCode: "SOC", groupeLabel: "Socialistes et apparentés",
                nbScrutins: 10040, nbScrutinsParticipes: 9958,
                pour: 83508, contre: 81976, abstention: 11450, nonVotant: 0, absent: 502500,
            },
        });
    });

    it("NOT_FOUND quand le groupe n'a pas de ligne sur la législature", async () => {
        const result = await getGroupeVotesBilanUseCase(makeRepository(), "XYZ", 17);
        expect(result).toEqual({ success: false, error: "NOT_FOUND" });
    });

    it("DB_ERROR quand le repository échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        const repository = makeRepository({ getBilan: jest.fn().mockRejectedValue(new Error("DB down")) });

        const result = await getGroupeVotesBilanUseCase(repository, "SOC", 17);

        expect(result).toEqual({ success: false, error: "DB_ERROR" });
    });
});

describe("getGroupesVotesBilanUseCase", () => {
    it("range les groupes de la gauche vers la droite, libellé à défaut du code", async () => {
        const repository = makeRepository({ getBilanParGroupe: jest.fn().mockResolvedValue([ligne("RN"), ligne("LFI-NFP"), ligne("EPR")]) });

        const result = await getGroupesVotesBilanUseCase(repository, 17);

        expect(repository.getBilanParGroupe).toHaveBeenCalledWith(17);
        if (!result.success) throw new Error("expected success");
        expect(result.data.map((b) => [b.groupeCode, b.groupeLabel])).toEqual([["LFI-NFP", "LFI-NFP"], ["EPR", "EPR"], ["RN", "RN"]]);
    });

    it("DB_ERROR quand le repository échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        const repository = makeRepository({ getBilanParGroupe: jest.fn().mockRejectedValue(new Error("DB down")) });

        expect(await getGroupesVotesBilanUseCase(repository, 17)).toEqual({ success: false, error: "DB_ERROR" });
    });
});
