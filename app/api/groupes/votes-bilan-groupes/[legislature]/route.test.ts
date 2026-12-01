/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/groupes/repositories/prisma-groupe-votes-bilan.repository", () => ({
    prismaGroupeVotesBilanRepository: { getBilan: jest.fn(), getBilanParGroupe: jest.fn() },
}));

import { GET } from "@/app/api/groupes/votes-bilan-groupes/[legislature]/route";
import { prismaGroupeVotesBilanRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupe-votes-bilan.repository";

const getBilanParGroupe = prismaGroupeVotesBilanRepository.getBilanParGroupe as jest.Mock;

const ligne = (groupe_code: string) => ({
    groupe_code, groupe_label: groupe_code, nb_scrutins: 10, nb_scrutins_participes: 8,
    nb_pour: 5, nb_contre: 4, nb_abstentions: 3, nb_non_votants: 0, nb_absents: 20,
});

function call(legislature: string) {
    return GET(new Request("http://localhost"), { params: Promise.resolve({ legislature }) });
}

describe("GET /api/groupes/votes-bilan-groupes/[legislature]", () => {
    afterEach(() => jest.resetAllMocks());

    it("200 avec un bilan par groupe, de la gauche vers la droite", async () => {
        getBilanParGroupe.mockResolvedValue([ligne("RN"), ligne("SOC")]);

        const res = await call("17");

        expect(getBilanParGroupe).toHaveBeenCalledWith(17);
        expect(res.status).toBe(200);
        expect((await res.json()).map((b: { groupeCode: string }) => b.groupeCode)).toEqual(["SOC", "RN"]);
    });

    it("400 quand la législature n'est pas un nombre", async () => {
        expect((await call("abc")).status).toBe(400);
        expect(getBilanParGroupe).not.toHaveBeenCalled();
    });

    it("500 quand le repository échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        getBilanParGroupe.mockRejectedValue(new Error("DB down"));
        expect((await call("17")).status).toBe(500);
    });
});
