/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/groupes/repositories/prisma-groupes-classement.repository", () => ({
    prismaGroupesClassementRepository: { getThemes: jest.fn(), getClassementGlobal: jest.fn(), getClassementTheme: jest.fn() },
}));

import { GET } from "@/app/api/groupes/classement/[legislature]/[theme]/route";
import { prismaGroupesClassementRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupes-classement.repository";

const getThemes = prismaGroupesClassementRepository.getThemes as jest.Mock;
const getClassementTheme = prismaGroupesClassementRepository.getClassementTheme as jest.Mock;

function call(legislature: string, theme: string) {
    return GET(new Request("http://localhost"), { params: Promise.resolve({ legislature, theme }) });
}

const COMMISSION = { theme: "commission", libelle: "Commission", description: "d", unite: "pourcentage", poids: 15 };

describe("GET /api/groupes/classement/[legislature]/[theme]", () => {
    afterEach(() => jest.resetAllMocks());

    it("200 avec le classement sur un thème", async () => {
        getThemes.mockResolvedValue([COMMISSION]);
        getClassementTheme.mockResolvedValue([{ code: "SOC", label: "Socialistes", score: 50, rang: 1, valeur: 80, nb_deputes: 60 }]);

        const res = await call("17", "commission");

        expect(getClassementTheme).toHaveBeenCalledWith(17, "commission");
        expect(res.status).toBe(200);
        expect(await res.json()).toMatchObject({
            theme: "commission",
            unite: "pourcentage",
            effectif: 1,
            lignes: [{ code: "SOC", label: "Socialistes", score: 50, rang: 1, valeur: 80, nbDeputes: 60 }],
        });
    });

    it("404 pour un thème inconnu", async () => {
        getThemes.mockResolvedValue([COMMISSION]);
        getClassementTheme.mockResolvedValue([]);
        expect((await call("17", "inconnu")).status).toBe(404);
    });

    it("400 quand le thème est mal formé", async () => {
        expect((await call("17", "a b")).status).toBe(400);
        expect(getThemes).not.toHaveBeenCalled();
    });

    it("500 quand le repository échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        getThemes.mockRejectedValue(new Error("DB down"));
        getClassementTheme.mockResolvedValue([]);
        expect((await call("17", "commission")).status).toBe(500);
    });
});
