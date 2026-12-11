import { getGroupeStatCohesionHixLegislatureUseCase } from "@/app/domains/groupes/use-cases/get-groupe-stat-cohesion-hix-legislature.use-case";
import { IGroupesStatsRepository } from "@/app/domains/groupes/repositories/IGroupesStatsRepository";

function makeRepository(overrides: Partial<IGroupesStatsRepository> = {}): IGroupesStatsRepository {
    return {
        getParite: jest.fn().mockResolvedValue(null),
        getPariteMoyenne: jest.fn().mockResolvedValue(null),
        getEffectifs: jest.fn().mockResolvedValue([]),
        getCohesionEvolution: jest.fn().mockResolvedValue([]),
        getCohesionParGroupe: jest.fn().mockResolvedValue([]),
        getCohesionEvolutionTousGroupes: jest.fn().mockResolvedValue([]),
        getPariteParGroupe: jest.fn().mockResolvedValue([]),
        getFeminisationMouvements: jest.fn().mockResolvedValue([]),
        getAgeParGroupe: jest.fn().mockResolvedValue([]),
        getCumulMandatsParGroupe: jest.fn().mockResolvedValue([]),
        getProximiteParPaire: jest.fn().mockResolvedValue([]),
        getPositionsVoteParGroupe: jest.fn().mockResolvedValue([]),
        getExpressionVotesParGroupe: jest.fn().mockResolvedValue([]),
        getParticipationParGroupe: jest.fn().mockResolvedValue([]),
        getParticipationEvolutionParGroupe: jest.fn().mockResolvedValue([]),
        listGroupesLegislature: jest.fn().mockResolvedValue([]),
        getParticipationEvolutionTousGroupes: jest.fn().mockResolvedValue([]),
        ...overrides,
    };
}

describe("getGroupeStatCohesionHixLegislatureUseCase", () => {
    it("maps repository rows to label/value items, value = indice de Hix (taux_cohesion) sur 100", async () => {
        const repository = makeRepository({
            getCohesionParGroupe: jest.fn().mockResolvedValue([
                { groupe_code: "RN", groupe_label: "Rassemblement National", taux_alignement: 0.912, taux_cohesion: 0.868 },
                { groupe_code: "LFI", groupe_label: "La France insoumise", taux_alignement: 0.854, taux_cohesion: 0.781 },
            ]),
        });

        const result = await getGroupeStatCohesionHixLegislatureUseCase(repository, 17);

        expect(repository.getCohesionParGroupe).toHaveBeenCalledWith(17);
        if (!result.success) throw new Error("expected success");
        expect(result.data).toEqual({
            items: [
                { label: "RN", value: 86.8 },
                { label: "LFI", value: 78.1 },
            ],
        });
    });

    it("returns err('DB_ERROR') when the repository throws", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        const repository = makeRepository({
            getCohesionParGroupe: jest.fn().mockRejectedValue(new Error("DB down")),
        });

        const result = await getGroupeStatCohesionHixLegislatureUseCase(repository, 17);

        expect(result).toEqual({ success: false, error: "DB_ERROR" });
    });
});
