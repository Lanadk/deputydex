import {createDonationCheckoutUseCase} from "@/app/domains/donations/use-cases/create-donation-checkout.use-case";
import type {IDonationCheckoutRepository} from "@/app/domains/donations/repositories/IDonationCheckoutRepository";

describe("createDonationCheckoutUseCase", () => {
    it("transmet le don au prestataire et renvoie l'adresse de la page de paiement", async () => {
        const createCheckout = jest.fn().mockResolvedValue({url: "https://pay.example/session"});
        const repository: IDonationCheckoutRepository = {createCheckout};

        const result = await createDonationCheckoutUseCase(repository, {frequency: "monthly", amountCents: 200});

        expect(createCheckout).toHaveBeenCalledWith({frequency: "monthly", amountCents: 200});
        expect(result).toEqual({success: true, data: {url: "https://pay.example/session"}});
    });

    it("renvoie DB_ERROR quand le prestataire échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => undefined);
        const repository: IDonationCheckoutRepository = {
            createCheckout: jest.fn().mockRejectedValue(new Error("injoignable")),
        };

        const result = await createDonationCheckoutUseCase(repository, {frequency: "once", amountCents: 100});

        expect(result).toEqual({success: false, error: "DB_ERROR"});
    });
});
