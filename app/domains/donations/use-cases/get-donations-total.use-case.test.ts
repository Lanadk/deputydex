import {getDonationsTotalUseCase} from "@/app/domains/donations/use-cases/get-donations-total.use-case";

describe("getDonationsTotalUseCase", () => {
    it("convertit le total de centimes en euros", async () => {
        const result = await getDonationsTotalUseCase({getTotalReceived: jest.fn().mockResolvedValue({totalCents: 1250})});

        expect(result).toEqual({success: true, data: {totalEuros: 12.5}});
    });

    it("renvoie 0 quand rien n'a encore été reçu", async () => {
        const result = await getDonationsTotalUseCase({getTotalReceived: jest.fn().mockResolvedValue({totalCents: 0})});

        expect(result).toEqual({success: true, data: {totalEuros: 0}});
    });

    it("renvoie DB_ERROR quand le prestataire échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => undefined);

        const result = await getDonationsTotalUseCase({getTotalReceived: jest.fn().mockRejectedValue(new Error("x"))});

        expect(result).toEqual({success: false, error: "DB_ERROR"});
    });
});