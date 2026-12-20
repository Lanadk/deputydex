import {donationsGateway} from "@/app/(ui)/gateways/donations/donations.gateway";

const fetchMock = jest.fn();

describe("donationsGateway", () => {
    beforeEach(() => {
        fetchMock.mockReset();
        global.fetch = fetchMock as unknown as typeof fetch;
    });

    it("envoie le don en JSON et renvoie l'adresse de paiement", async () => {
        fetchMock.mockResolvedValue({ok: true, status: 200, json: async () => ({url: "https://pay.example/s"})});

        const dto = await donationsGateway.createCheckout({frequency: "monthly", amountCents: 200});

        expect(dto).toEqual({url: "https://pay.example/s"});
        expect(fetchMock).toHaveBeenCalledWith("/api/donations/checkout", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({frequency: "monthly", amountCents: 200}),
        });
    });

    it("lève une erreur avec le statut quand la route échoue", async () => {
        fetchMock.mockResolvedValue({ok: false, status: 500, json: async () => ({})});

        await expect(donationsGateway.createCheckout({frequency: "once", amountCents: 100})).rejects.toThrow("500");
    });
});
