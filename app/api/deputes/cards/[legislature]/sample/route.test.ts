/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/deputes/repositories/prisma-deputes-cards.repository", () => ({
    prismaDeputesCardsRepository: { getDeputeCards: jest.fn() },
}));

import { GET } from "@/app/api/deputes/cards/[legislature]/sample/route";
import { prismaDeputesCardsRepository } from "@/app/infrastructure/deputes/repositories/prisma-deputes-cards.repository";

const getDeputeCards = prismaDeputesCardsRepository.getDeputeCards as jest.Mock;

const call = (legislature: string) =>
    GET(new Request(`http://localhost/api/deputes/cards/${legislature}/sample`), { params: Promise.resolve({ legislature }) });

describe("GET /api/deputes/cards/[legislature]/sample", () => {
    afterEach(() => jest.resetAllMocks());

    it("returns 200 with the sample, reading the parsed legislature", async () => {
        getDeputeCards.mockResolvedValue([]);

        const res = await call("17");

        expect(getDeputeCards).toHaveBeenCalledWith(17);
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual([]);
    });

    it("returns 400 when the legislature is not a number", async () => {
        const res = await call("abc");

        expect(res.status).toBe(400);
        expect(getDeputeCards).not.toHaveBeenCalled();
    });

    it("returns 500 when the repository throws", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        getDeputeCards.mockRejectedValue(new Error("DB down"));

        const res = await call("17");

        expect(res.status).toBe(500);
        expect(await res.json()).toEqual({ error: "DB_ERROR", message: "Erreur serveur" });
    });
});
