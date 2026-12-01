/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/remuneration/repositories/prisma-remuneration.repository", () => ({
    prismaRemunerationRepository: { getDepute: jest.fn(), getDeputes: jest.fn(), getGroupes: jest.fn(), getAssemblee: jest.fn() },
}));

import { GET } from "@/app/api/deputes/[uid]/remuneration/[legislature]/route";
import { GET as GET_DEPUTES } from "@/app/api/deputes/remuneration/[legislature]/route";
import { GET as GET_GROUPES } from "@/app/api/groupes/remuneration/[legislature]/route";
import { GET as GET_ASSEMBLEE } from "@/app/api/legislatures/[legislature]/remuneration/route";
import { prismaRemunerationRepository as repo } from "@/app/infrastructure/remuneration/repositories/prisma-remuneration.repository";

const req = new Request("http://localhost");
const legislature = (l: string) => ({ params: Promise.resolve({ legislature: l }) });

describe("routes de la rémunération estimée", () => {
    afterEach(() => jest.resetAllMocks());

    it("député : 404 sans mandat, 400 législature invalide, 500 base en panne", async () => {
        (repo.getDepute as jest.Mock).mockResolvedValue(null);
        expect((await GET(req, { params: Promise.resolve({ uid: "PA1", legislature: "17" }) })).status).toBe(404);
        expect(repo.getDepute).toHaveBeenCalledWith("PA1", 17);

        expect((await GET(req, { params: Promise.resolve({ uid: "PA1", legislature: "abc" }) })).status).toBe(400);

        jest.spyOn(console, "error").mockImplementation(() => {});
        (repo.getDepute as jest.Mock).mockRejectedValue(new Error("DB down"));
        expect((await GET(req, { params: Promise.resolve({ uid: "PA1", legislature: "17" }) })).status).toBe(500);
    });

    it("députés et groupes : 200, listes triées du mieux au moins bien payé", async () => {
        (repo.getDeputes as jest.Mock).mockResolvedValue([]);
        (repo.getGroupes as jest.Mock).mockResolvedValue([
            { groupe_code: "RN", groupe_label: "RN", nb_deputes: 1, brut_mensuel_moyen: 7649.63, indemnites_speciales_mensuelles_moyennes: 0, retenue_mensuelle_moyenne: 0, nb_deputes_avec_retenue: 0, brut_total: 0, retenues_total: 0 },
            { groupe_code: "EPR", groupe_label: "EPR", nb_deputes: 1, brut_mensuel_moyen: 7811.18, indemnites_speciales_mensuelles_moyennes: 0, retenue_mensuelle_moyenne: 0, nb_deputes_avec_retenue: 0, brut_total: 0, retenues_total: 0 },
        ]);

        expect((await GET_DEPUTES(req, legislature("17"))).status).toBe(200);
        const groupes = await GET_GROUPES(req, legislature("17"));
        expect((await groupes.json()).map((g: { groupeCode: string }) => g.groupeCode)).toEqual(["EPR", "RN"]);
    });

    it("Assemblée : 404 sans donnée", async () => {
        (repo.getAssemblee as jest.Mock).mockResolvedValue(null);
        expect((await GET_ASSEMBLEE(req, legislature("17"))).status).toBe(404);
    });
});
