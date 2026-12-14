/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/deputes/repositories/prisma-deputes-classement.repository", () => ({
    prismaDeputesClassementRepository: { getThemes: jest.fn(), getClassementGlobal: jest.fn(), getClassementTheme: jest.fn() },
}));

import { GET } from "@/app/api/deputes/classement/[legislature]/[theme]/route";
import { prismaDeputesClassementRepository } from "@/app/infrastructure/deputes/repositories/prisma-deputes-classement.repository";

const getThemes = prismaDeputesClassementRepository.getThemes as jest.Mock;
const getClassementGlobal = prismaDeputesClassementRepository.getClassementGlobal as jest.Mock;

function call(legislature: string, theme: string) {
    return GET(new Request("http://localhost"), { params: Promise.resolve({ legislature, theme }) });
}

describe("GET /api/deputes/classement/[legislature]/[theme]", () => {
    afterEach(() => jest.resetAllMocks());

    it("200 avec le classement global", async () => {
        getThemes.mockResolvedValue([]);
        getClassementGlobal.mockResolvedValue([]);

        const res = await call("17", "global");

        expect(getClassementGlobal).toHaveBeenCalledWith(17);
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ theme: "global", unite: null, effectif: 0, themes: [], lignes: [] });
    });

    it("404 pour un thème inconnu", async () => {
        getThemes.mockResolvedValue([]);
        (prismaDeputesClassementRepository.getClassementTheme as jest.Mock).mockResolvedValue([]);
        expect((await call("17", "inconnu")).status).toBe(404);
    });

    it("400 quand la législature ou le thème est mal formé", async () => {
        expect((await call("abc", "global")).status).toBe(400);
        expect((await call("17", "Votes-Solennels")).status).toBe(400);
        expect(getThemes).not.toHaveBeenCalled();
    });

    it("500 quand le repository échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        getThemes.mockResolvedValue([]);
        getClassementGlobal.mockRejectedValue(new Error("DB down"));
        expect((await call("17", "global")).status).toBe(500);
    });
});
