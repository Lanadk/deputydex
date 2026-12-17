import { DEPUTE_COMPORTEMENT_VOTE_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/votes/comportement.sections";

function mockFetchJson(body: unknown) {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true, json: async () => body });
    global.fetch = fetchMock as unknown as typeof fetch;
    return fetchMock;
}

describe("Fiche député — section Comportement au vote", () => {
    const STATS = {
        totalVotes: 10, totalPour: 4, totalContre: 3, totalAbstentions: 1, totalNonVotants: 2, rebelVotesCount: 0,
        tauxFidelite: 90, tauxParticipation: 23.2, scrutinsVotables: 10040, votesExprimes: 2332, votesParDelegation: 20,
    };
    const votes = () => DEPUTE_COMPORTEMENT_VOTE_SECTION;

    it("rapporte les votes exprimés aux scrutins où il pouvait voter", async () => {
        mockFetchJson(STATS);

        const dataMap = await votes().gatewayFn!({ uid: "PA267780", legislature: 17 });

        expect(dataMap["kpi-vote-total"]).toEqual({ data: { label: "votes exprimés, sur 10040 scrutins où il pouvait voter", value: 2332 } });
    });

    it("donnée manquante : « — » et pas de « sur null scrutins »", async () => {
        mockFetchJson({ ...STATS, scrutinsVotables: null, votesExprimes: null, votesParDelegation: null });

        const dataMap = await votes().gatewayFn!({ uid: "PA267780", legislature: 17 });

        expect(dataMap["kpi-vote-total"]).toEqual({ data: { label: "votes exprimés", value: "—" } });
    });
});
