import { IPresenceStatsRepository } from "@/app/domains/presence/repositories/IPresenceStatsRepository";
import {
    getAssembleeParticipationEvolutionUseCase,
    getDeputeParticipationEvolutionUseCase,
    getDeputeScrutinsVolumesUseCase,
    getDeputeVotesMensuelsUseCase,
    getGroupeParticipationEvolutionUseCase,
} from "@/app/domains/presence/use-cases/get-presence-stats.use-case";

const repository = (methods: Partial<Record<keyof IPresenceStatsRepository, jest.Mock>>) =>
    methods as unknown as IPresenceStatsRepository;

const mois = (date: string, taux: number | null, personnels = 0, delegation = 0) => ({
    mois: new Date(`${date}T00:00:00Z`),
    taux_participation_scrutins: taux,
    votes_personnels: personnels,
    votes_par_delegation: delegation,
});

const LIGNES = [mois("2025-02-01", 40, 12, 2), mois("2025-01-01", 25, 5), mois("2024-08-01", null)];
const EVOLUTION = { points: [{ label: "2025-01", value: 25 }, { label: "2025-02", value: 40 }] };

describe("participation aux scrutins", () => {
    it("député : taux par mois, chronologique, mois sans scrutin ignoré", async () => {
        const getDeputeMensuelle = jest.fn().mockResolvedValue(LIGNES);

        const result = await getDeputeParticipationEvolutionUseCase(repository({ getDeputeMensuelle }), "PA1", 17);

        expect(getDeputeMensuelle).toHaveBeenCalledWith("PA1", 17);
        expect(result).toEqual({ success: true, data: EVOLUTION });
    });

    it("groupe et Assemblée : même courbe", async () => {
        const getGroupeMensuelle = jest.fn().mockResolvedValue(LIGNES);
        const getAssembleeMensuelle = jest.fn().mockResolvedValue(LIGNES);
        const repo = repository({ getGroupeMensuelle, getAssembleeMensuelle });

        expect(await getGroupeParticipationEvolutionUseCase(repo, "EPR", 17)).toEqual({ success: true, data: EVOLUTION });
        expect(await getAssembleeParticipationEvolutionUseCase(repo, 17)).toEqual({ success: true, data: EVOLUTION });
    });

    it("votes mensuels : en personne et par délégation, mois par mois", async () => {
        const repo = repository({ getDeputeMensuelle: jest.fn().mockResolvedValue(LIGNES.slice(0, 2)) });

        const result = await getDeputeVotesMensuelsUseCase(repo, "PA1", 17);

        expect(result).toEqual({
            success: true,
            data: {
                series: [
                    { name: "Votes en personne", items: [{ label: "2025-01", value: 5 }, { label: "2025-02", value: 12 }] },
                    { name: "Votes par délégation", items: [{ label: "2025-01", value: 0 }, { label: "2025-02", value: 2 }] },
                ],
            },
        });
    });

    it("volumes : scrutins publics et votes de la législature", async () => {
        const getDeputeParLegislature = jest.fn().mockResolvedValue([
            { legislature: 17, scrutins: 100, votes_personnels: 30, votes_par_delegation: 4 },
        ]);

        const result = await getDeputeScrutinsVolumesUseCase(repository({ getDeputeParLegislature }), "PA1", 17);

        expect(result).toEqual({
            success: true,
            data: {
                series: [{
                    name: "17ᵉ législature",
                    items: [
                        { label: "1 · Scrutins publics", value: 100 },
                        { label: "2 · Votes en personne", value: 30 },
                        { label: "3 · Votes par délégation", value: 4 },
                    ],
                }],
            },
        });
    });

    it("lecture en échec : DB_ERROR", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        const repo = repository({ getDeputeMensuelle: jest.fn().mockRejectedValue(new Error("vue absente")) });

        expect(await getDeputeParticipationEvolutionUseCase(repo, "PA1", 17)).toEqual({ success: false, error: "DB_ERROR" });
    });
});
