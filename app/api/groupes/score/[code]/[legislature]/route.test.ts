/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/groupes/repositories/prisma-groupe-score.repository", () => ({
    prismaGroupeScoreRepository: { getScore: jest.fn(), getScoreThemes: jest.fn() },
}));

import { GET } from "@/app/api/groupes/score/[code]/[legislature]/route";
import { prismaGroupeScoreRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupe-score.repository";

const getScore = prismaGroupeScoreRepository.getScore as jest.Mock;
const getScoreThemes = prismaGroupeScoreRepository.getScoreThemes as jest.Mock;

function call(code: string, legislature: string) {
    return GET(new Request("http://localhost"), { params: Promise.resolve({ code, legislature }) });
}

describe("GET /api/groupes/score/[code]/[legislature]", () => {
    afterEach(() => jest.resetAllMocks());

    it("200 avec le score du groupe", async () => {
        getScore.mockResolvedValue({ score: 47, rang: 6, effectif: 11 });
        getScoreThemes.mockResolvedValue([]);

        const res = await call("SOC", "17");

        expect(getScore).toHaveBeenCalledWith("SOC", 17);
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ score: 47, rang: 6, effectif: 11, composantes: [] });
    });

    it("200 avec un score vide quand le groupe n'a pas de ligne", async () => {
        getScore.mockResolvedValue(null);
        getScoreThemes.mockResolvedValue([]);
        expect((await call("NI", "17")).status).toBe(200);
    });

    it("400 quand la législature n'est pas un nombre", async () => {
        expect((await call("SOC", "abc")).status).toBe(400);
        expect(getScore).not.toHaveBeenCalled();
    });

    it("500 quand le repository échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        getScore.mockRejectedValue(new Error("DB down"));
        getScoreThemes.mockResolvedValue([]);
        expect((await call("SOC", "17")).status).toBe(500);
    });
});
