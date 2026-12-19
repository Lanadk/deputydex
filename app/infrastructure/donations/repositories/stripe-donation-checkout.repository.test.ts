import {stripeDonationCheckoutRepository} from "@/app/infrastructure/donations/repositories/stripe-donation-checkout.repository";

const fetchMock = jest.fn();

function stripeResponse(body: unknown, status = 200) {
    return {ok: status >= 200 && status < 300, status, json: async () => body};
}

function sentParams(): URLSearchParams {
    const init = fetchMock.mock.calls[0]![1] as {body: URLSearchParams};
    return init.body;
}

describe("stripeDonationCheckoutRepository", () => {
    const originalKey = process.env.STRIPE_SECRET_KEY;

    beforeEach(() => {
        fetchMock.mockReset();
        global.fetch = fetchMock as unknown as typeof fetch;
        process.env.STRIPE_SECRET_KEY = "sk_test_cle";
    });

    afterAll(() => {
        if (originalKey === undefined) delete process.env.STRIPE_SECRET_KEY;
        else process.env.STRIPE_SECRET_KEY = originalKey;
    });

    it("ouvre un paiement ponctuel en euros, avec le bouton « donner »", async () => {
        fetchMock.mockResolvedValue(stripeResponse({url: "https://checkout.stripe.com/c/pay/cs_1"}));

        const entity = await stripeDonationCheckoutRepository.createCheckout({frequency: "once", amountCents: 250});

        expect(entity).toEqual({url: "https://checkout.stripe.com/c/pay/cs_1"});
        expect(fetchMock.mock.calls[0]![0]).toBe("https://api.stripe.com/v1/checkout/sessions");
        const init = fetchMock.mock.calls[0]![1] as {method: string; headers: Record<string, string>};
        expect(init.method).toBe("POST");
        expect(init.headers.Authorization).toBe("Bearer sk_test_cle");

        const params = sentParams();
        expect(params.get("mode")).toBe("payment");
        expect(params.get("submit_type")).toBe("donate");
        expect(params.get("line_items[0][price_data][currency]")).toBe("eur");
        expect(params.get("line_items[0][price_data][unit_amount]")).toBe("250");
        expect(params.get("line_items[0][price_data][recurring][interval]")).toBeNull();
        expect(params.get("success_url")).toMatch(/\/donations\?don=merci$/);
        expect(params.get("cancel_url")).toMatch(/\/donations\?don=annule$/);
    });

    it("ouvre un abonnement mensuel, sans le bouton « donner » réservé au paiement unique", async () => {
        fetchMock.mockResolvedValue(stripeResponse({url: "https://checkout.stripe.com/c/pay/cs_2"}));

        await stripeDonationCheckoutRepository.createCheckout({frequency: "monthly", amountCents: 100});

        const params = sentParams();
        expect(params.get("mode")).toBe("subscription");
        expect(params.get("line_items[0][price_data][recurring][interval]")).toBe("month");
        expect(params.get("line_items[0][price_data][unit_amount]")).toBe("100");
        expect(params.get("submit_type")).toBeNull();
    });

    it("lève sans appeler Stripe quand la clé secrète n'est pas définie", async () => {
        delete process.env.STRIPE_SECRET_KEY;

        await expect(
            stripeDonationCheckoutRepository.createCheckout({frequency: "once", amountCents: 100})
        ).rejects.toThrow("STRIPE_SECRET_KEY");
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("lève, sans reprendre la clé dans le message, quand Stripe refuse la demande", async () => {
        fetchMock.mockResolvedValue(stripeResponse({error: {message: "invalid"}}, 401));

        const attempt = stripeDonationCheckoutRepository.createCheckout({frequency: "once", amountCents: 100});

        await expect(attempt).rejects.toThrow("HTTP 401");
        await expect(attempt).rejects.not.toThrow("sk_test_cle");
    });

    it("lève quand la réponse ne contient pas d'adresse de paiement", async () => {
        fetchMock.mockResolvedValue(stripeResponse({id: "cs_3"}));

        await expect(
            stripeDonationCheckoutRepository.createCheckout({frequency: "once", amountCents: 100})
        ).rejects.toThrow("adresse de paiement");
    });
});
