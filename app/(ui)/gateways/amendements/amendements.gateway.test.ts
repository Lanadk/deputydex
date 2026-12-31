import { amendementsGateway } from "@/app/(ui)/gateways/amendements/amendements.gateway";

const noFilter = { q: "", issue: "", instance: "", groupe: "", depute: "", dossier: "", du: "", au: "", page: 1 };

describe("amendementsGateway", () => {
    const fetchMock = jest.fn();
    beforeEach(() => {
        global.fetch = fetchMock;
        fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({}) });
    });
    afterEach(() => jest.clearAllMocks());

    it("n'envoie que les filtres remplis", async () => {
        await amendementsGateway.getAmendementsList(17, noFilter);
        await amendementsGateway.getAmendementsList(17, { ...noFilter, issue: "adopte", q: "l'eau", page: 3 });
        expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
            expect.stringMatching(/\/api\/amendements\/list\/17\?$/),
            expect.stringMatching(/\/api\/amendements\/list\/17\?q=l%27eau&issue=adopte&page=3$/),
        ]);
    });

    it("demande les choix des filtres", async () => {
        await amendementsGateway.getAmendementOptions(17, { issue: "", instance: "", groupe: "SOC", depute: "", dossier: "", du: "", au: "" });
        expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/amendements\/options\/17\?groupe=SOC$/);
    });

    it("un amendement inconnu vaut null, une panne lève", async () => {
        fetchMock.mockResolvedValueOnce({ ok: false, status: 404 });
        expect(await amendementsGateway.findAmendement("X")).toBeNull();
        fetchMock.mockResolvedValueOnce({ ok: false, status: 500 });
        await expect(amendementsGateway.findAmendement("X")).rejects.toThrow("Failed to get amendment X");
    });
});
