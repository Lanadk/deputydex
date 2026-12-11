/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/groupes/repositories/prisma-groupe-cohesion.repository", () => ({
    prismaGroupeCohesionRepository: { getGroupeCohesionLegislature: jest.fn() },
}));

import { GET } from "@/app/api/groupes/cohesion/[code]/[legislature]/route";
import { prismaGroupeCohesionRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupe-cohesion.repository";

const getGroupeCohesionLegislature = prismaGroupeCohesionRepository.getGroupeCohesionLegislature as jest.Mock;

function call(code: string, legislature: string) {
    return GET(new Request("http://localhost"), { params: Promise.resolve({ code, legislature }) });
}

describe("GET /api/groupes/cohesion/[code]/[legislature]", () => {
    afterEach(() => jest.resetAllMocks());

    it("returns 200 with the cohesion history DTO", async () => {
        getGroupeCohesionLegislature.mockResolvedValue({
            evolutionCohesionLegislature: [{ mois: new Date("2024-07-01"), taux_alignement: 0.92 }],
            cohesionLegislature: { nb_scrutins_couverts: 120, taux_alignement: 0.917, taux_cohesion: 0.876 },
            couvertureScrutins: { nb_scrutins_couverts: 120, nb_scrutins_legislature: 150, taux_couverture_scrutins: 0.8 },
            participationLegislature: { taux_participation_legislature: 0.62 },
            proximiteGouvernement: { taux_proximite: 0.734 },
        });

        const res = await call("REN", "17");

        expect(getGroupeCohesionLegislature).toHaveBeenCalledWith("REN", 17);
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({
            evolutionCohesionLegislature: [{ key: "2024-07", value: 92 }],
            tauxAlignementLegislature: 92,
            indiceHixLegislature: 88,
            nbScrutinsCouverts: 120,
            tauxParticipationLegislature: 0.62,
            tauxProximiteGouvernement: 73,
        });
    });

    it("returns 400 when the legislature is not a number", async () => {
        const res = await call("REN", "abc");

        expect(res.status).toBe(400);
        expect(getGroupeCohesionLegislature).not.toHaveBeenCalled();
    });

    it("returns 500 when the repository throws", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        getGroupeCohesionLegislature.mockRejectedValue(new Error("DB down"));

        const res = await call("REN", "17");

        expect(res.status).toBe(500);
    });
});
