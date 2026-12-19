import {stripeDonationsTotalRepository} from "@/app/infrastructure/donations/repositories/stripe-donations-total.repository";

const fetchMock = jest.fn();
const page = (data: object[], hasMore = false) => ({ok: true, status: 200, json: async () => ({data, has_more: hasMore})});
const charge = (id: string, amount: number, extra: object = {}) =>
    ({id, amount, amount_refunded: 0, paid: true, currency: "eur", ...extra});

describe("stripeDonationsTotalRepository", () => {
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

    it("additionne les paiements réussis en euros, remboursements déduits", async () => {
        fetchMock.mockResolvedValue(page([
            charge("ch_1", 100),
            charge("ch_2", 200, {amount_refunded: 50}),
            charge("ch_3", 500, {paid: false}),
            charge("ch_4", 700, {currency: "usd"}),
        ]));

        expect(await stripeDonationsTotalRepository.getTotalReceived()).toEqual({totalCents: 250});
    });

    it("parcourt toutes les pages", async () => {
        fetchMock
            .mockResolvedValueOnce(page([charge("ch_1", 100)], true))
            .mockResolvedValueOnce(page([charge("ch_2", 200)]));

        expect(await stripeDonationsTotalRepository.getTotalReceived()).toEqual({totalCents: 300});
        expect(String(fetchMock.mock.calls[1]![0])).toContain("starting_after=ch_1");
    });

    it("lève sans appeler Stripe quand la clé n'est pas définie", async () => {
        delete process.env.STRIPE_SECRET_KEY;

        await expect(stripeDonationsTotalRepository.getTotalReceived()).rejects.toThrow("STRIPE_SECRET_KEY");
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("lève quand Stripe refuse la demande", async () => {
        fetchMock.mockResolvedValue({ok: false, status: 401, json: async () => ({})});

        await expect(stripeDonationsTotalRepository.getTotalReceived()).rejects.toThrow("HTTP 401");
    });
});