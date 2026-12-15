/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/deputes/repositories/prisma-depute-score.repository", () => ({
    prismaDeputeScoreRepository: { getScore: jest.fn(), getScoreThemes: jest.fn(), aPresideAssemblee: jest.fn() },
}));

import { GET } from "@/app/api/deputes/[uid]/score/[legislature]/route";
import { prismaDeputeScoreRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-score.repository";

const getScore = prismaDeputeScoreRepository.getScore as jest.Mock;
const getScoreThemes = prismaDeputeScoreRepository.getScoreThemes as jest.Mock;
const aPresideAssemblee = prismaDeputeScoreRepository.aPresideAssemblee as jest.Mock;

function call(uid: string, legislature: string) {
    return GET(new Request("http://localhost"), { params: Promise.resolve({ uid, legislature }) });
}

describe("GET /api/deputes/[uid]/score/[legislature]", () => {
    afterEach(() => jest.resetAllMocks());

    it("200 avec le score du député", async () => {
        getScore.mockResolvedValue({ score: 68, rang: 186, effectif: 577 });
        getScoreThemes.mockResolvedValue([]);
        aPresideAssemblee.mockResolvedValue(false);

        const res = await call("PA1", "17");

        expect(getScore).toHaveBeenCalledWith("PA1", 17);
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ score: 68, rang: 186, effectif: 577, composantes: [], presideAssemblee: false });
    });

    it("400 quand la législature n'est pas un nombre", async () => {
        expect((await call("PA1", "abc")).status).toBe(400);
        expect(getScore).not.toHaveBeenCalled();
    });

    it("500 quand le repository échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        getScore.mockRejectedValue(new Error("DB down"));
        getScoreThemes.mockResolvedValue([]);
        aPresideAssemblee.mockResolvedValue(false);
        expect((await call("PA1", "17")).status).toBe(500);
    });
});
