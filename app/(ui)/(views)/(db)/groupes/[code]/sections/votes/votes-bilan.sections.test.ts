jest.mock("@/app/(ui)/gateways/groupes/groupes.gateway", () => ({
    groupesGateway: { getGroupeVotesBilan: jest.fn() },
}));

import { GROUPE_VOTES_BILAN_SECTION } from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/votes/votes-bilan.sections";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";

const getGroupeVotesBilan = groupesGateway.getGroupeVotesBilan as jest.Mock;

describe("Fiche groupe — section Bilan des votes", () => {
    it("affiche les nombres par position, les scrutins participés et la part des absences", async () => {
        getGroupeVotesBilan.mockResolvedValue({
            groupeCode: "SOC", groupeLabel: "Socialistes", nbScrutins: 10040, nbScrutinsParticipes: 9958,
            pour: 600, contre: 300, abstention: 100, nonVotant: 0, absent: 1000,
        });

        const data = (await GROUPE_VOTES_BILAN_SECTION.gatewayFn!({ code: "SOC", legislature: 17 })) as unknown as Record<string, { data: unknown }>;

        expect(getGroupeVotesBilan).toHaveBeenCalledWith("SOC", 17);
        expect(data["kpi-bilan-scrutins-participes"]!.data).toEqual({ label: "scrutins auxquels le groupe a pris part", value: "9 958 sur 10 040" });
        expect(data["kpi-bilan-exprimes"]!.data).toEqual({ label: "votes exprimés (pour + contre + abstention)", value: "1 000" });
        expect(data["kpi-bilan-absent"]!.data).toEqual({ label: "absences · 50 % des positions", value: "1 000" });
        expect(data["kpi-bilan-total"]!.data).toEqual({ label: "positions au total (un député × un scrutin)", value: "2 000" });
        expect(data["chart-bilan-votes-groupe"]!.data).toEqual([
            { label: "Pour", value: 600 },
            { label: "Contre", value: 300 },
            { label: "Abstention", value: 100 },
            { label: "Non-votant", value: 0 },
            { label: "Absent", value: 1000 },
        ]);
    });
});
