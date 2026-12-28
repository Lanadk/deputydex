/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/db/prisma/prisma", () => ({ prisma: { $queryRaw: jest.fn() } }));

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { prismaScrutinDetailRepository as repository } from "@/app/infrastructure/scrutins/repositories/prisma-scrutin-detail.repository";

const queryRaw = prisma.$queryRaw as unknown as jest.Mock;

/** La requête envoyée : son texte et ses paramètres. */
const requete = () => {
    const [fragments, ...valeurs] = queryRaw.mock.calls[0];
    return { sql: fragments.join("?") as string, valeurs };
};

describe("prismaScrutinDetailRepository", () => {
    beforeEach(() => queryRaw.mockResolvedValue([]));
    afterEach(() => jest.resetAllMocks());

    it("renvoie null pour un scrutin inconnu", async () => {
        await expect(repository.getScrutin("VTANR5L17V1")).resolves.toBeNull();
        expect(requete().valeurs).toEqual(["VTANR5L17V1"]);
    });

    it.each([
        ["getScrutinGroupes", "gp.position AS position_majoritaire"],
        ["getScrutinVotes", "gp.position_reference"],
    ] as const)("%s lit la position recalculée du groupe", async (methode, colonne) => {
        await repository[methode]("VTANR5L17V1");

        const { sql, valeurs } = requete();
        expect(valeurs).toEqual(["VTANR5L17V1"]);
        expect(sql).toContain("mv_scrutins_groupes_positions");
        expect(sql).toContain(colonne);
        expect(sql).not.toContain("sg.position_majoritaire");
    });

    it("lit les sièges du jour du scrutin", async () => {
        await expect(repository.getScrutinSieges("VTANR5L17V1")).resolves.toEqual([]);

        const { sql, valeurs } = requete();
        expect(valeurs).toEqual(["VTANR5L17V1"]);
        expect(sql).toContain("COALESCE(m.mandature_date_prise_fonction, m.date_debut) <= s.date_scrutin");
    });
});
