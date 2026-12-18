jest.mock("@/app/(ui)/gateways/groupes/groupes.gateway", () => ({
    groupesGateway: { getGroupesVotesBilan: jest.fn() },
}));
jest.mock("@/app/(ui)/gateways/statistics/statistics.gateway", () => ({
    statisticsGateway: { fetchStat: jest.fn() },
}));

import { buildBilanRecit } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/positions-de-vote/bilan.sections";
import { POSITIONS_DE_VOTE_SECTIONS } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/positions-de-vote/config";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { GroupeVotesBilanDTO } from "@/app/domains/groupes/dto/groupe-votes-bilan.dto";

const getGroupesVotesBilan = groupesGateway.getGroupesVotesBilan as jest.Mock;

const bilan = (groupeCode: string, nbScrutinsParticipes: number): GroupeVotesBilanDTO => ({
    groupeCode, groupeLabel: `Groupe ${groupeCode}`, nbScrutins: 100, nbScrutinsParticipes,
    pour: 10, contre: 10, abstention: 5, nonVotant: 0, absent: 75,
});

describe("Chiffres clés — bilan des votes en nombres", () => {
    it("récit : le groupe qui a pris part au plus de scrutins, et le poids des absents", () => {
        const items = buildBilanRecit({ legislature: 17, bilans: [bilan("SOC", 80), bilan("RN", 95)] });

        expect(items[1]).toEqual({ type: "highlight", content: "Groupe RN est le groupe qui a pris part au plus grand nombre de scrutins : 95 sur 100." });
        expect(items[2]).toEqual({ type: "text", content: expect.stringMatching(/^Au total, 50 votes exprimés .* et 150 absences : les absents représentent 75 % des positions/) });
    });

    it("récit : données indisponibles sans groupe", () => {
        expect(buildBilanRecit({ legislature: 17, bilans: [] })).toEqual([{ type: "text", content: "Données indisponibles pour l'instant." }]);
    });

    it("la section lit le bilan de la législature et alimente table et graphiques", async () => {
        const bilans = [bilan("SOC", 80)];
        getGroupesVotesBilan.mockResolvedValue(bilans);
        const section = POSITIONS_DE_VOTE_SECTIONS.find((s) => s.id === "positions-de-vote-bilan")!;

        const data = (await section.gatewayFn!({ legislature: 17 })) as unknown as Record<string, { data: { presents: number; absents: number }[]; series: { dataKey: string }[] }>;

        expect(getGroupesVotesBilan).toHaveBeenCalledWith(17);
        expect(data["table-bilan-votes-groupes"]).toBe(bilans);
        expect(data["chart-bilan-votes-groupes"]?.series).toHaveLength(5);
        expect(data["chart-bilan-votes-exprimes-groupes"]?.series).toHaveLength(4);
        expect(data["chart-bilan-presents-absents-groupes"]?.series.map((s) => s.dataKey)).toEqual(["presents", "absents"]);
        const [pct] = data["chart-bilan-presents-absents-groupes-pct"]?.data ?? [];
        expect(pct!.presents + pct!.absents).toBeCloseTo(100);
    });
});
