/**
 * @jest-environment node
 */
import {POST} from "@/app/api/donations/checkout/route";
import {stripeDonationCheckoutRepository} from "@/app/infrastructure/donations/repositories/stripe-donation-checkout.repository";

jest.mock("@/app/infrastructure/donations/repositories/stripe-donation-checkout.repository", () => ({
    stripeDonationCheckoutRepository: {createCheckout: jest.fn()},
}));

const createCheckout = stripeDonationCheckoutRepository.createCheckout as jest.Mock;

function post(body: unknown) {
    return POST(new Request("http://localhost/api/donations/checkout", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: typeof body === "string" ? body : JSON.stringify(body),
    }));
}

describe("POST /api/donations/checkout", () => {
    beforeEach(() => {
        createCheckout.mockReset();
        jest.spyOn(console, "error").mockImplementation(() => undefined);
    });

    it("renvoie l'adresse de paiement, sans mise en cache", async () => {
        createCheckout.mockResolvedValue({url: "https://pay.example/s"});

        const res = await post({frequency: "monthly", amountCents: 200});

        expect(res.status).toBe(200);
        expect(res.headers.get("Cache-Control")).toBe("no-store");
        expect(await res.json()).toEqual({url: "https://pay.example/s"});
        expect(createCheckout).toHaveBeenCalledWith({frequency: "monthly", amountCents: 200});
    });

    it.each([
        ["un montant hors bornes", {frequency: "once", amountCents: 5}],
        ["une fréquence inconnue", {frequency: "yearly", amountCents: 100}],
        ["un corps qui n'est pas du JSON", "pas du json"],
    ])("répond 400 sans appeler le prestataire pour %s", async (_label, body) => {
        const res = await post(body);

        expect(res.status).toBe(400);
        expect((await res.json()).error).toBe("INVALID_INPUT");
        expect(createCheckout).not.toHaveBeenCalled();
    });

    it("répond 500 quand le prestataire échoue", async () => {
        createCheckout.mockRejectedValue(new Error("Stripe injoignable"));

        const res = await post({frequency: "once", amountCents: 100});

        expect(res.status).toBe(500);
        expect(await res.json()).toEqual({error: "DB_ERROR", message: "Le paiement est momentanément indisponible"});
    });
});
