import { dossiersGateway } from "@/app/(ui)/gateways/dossiers/dossiers.gateway";

describe("dossiersGateway", () => {
    it("un dossier inconnu vaut null, une panne lève", async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) });
        global.fetch = fetchMock;
        expect(await dossiersGateway.findDossier("D/1")).toBeNull();
        expect(fetchMock.mock.calls[0][0]).toContain("/api/dossiers/detail/D%2F1");
        fetchMock.mockResolvedValue({ ok: false, status: 500, json: async () => ({}) });
        await expect(dossiersGateway.findDossier("D1")).rejects.toThrow("Failed to get legislative file D1");
    });
});
