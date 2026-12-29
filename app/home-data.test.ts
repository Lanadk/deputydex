/**
 * @jest-environment node
 */
jest.mock("@/app/(ui)/gateways/legislatures/legislatures.gateway", () => ({
    legislaturesGateway: { getCurrent: jest.fn(), getAll: jest.fn(), getChiffres: jest.fn() },
}));
jest.mock("@/app/(ui)/gateways/groupes/groupes.gateway", () => ({ groupesGateway: { getGroupesCards: jest.fn() } }));

import { getHomeData } from "@/app/home-data";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { legislaturesGateway } from "@/app/(ui)/gateways/legislatures/legislatures.gateway";

const L17 = { id: 17, number: 17, startDate: "2024-07-18", endDate: null };
const mock = (fn: unknown) => fn as jest.Mock;

describe("getHomeData", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mock(legislaturesGateway.getCurrent).mockResolvedValue(L17);
        mock(legislaturesGateway.getAll).mockResolvedValue([L17]);
        mock(legislaturesGateway.getChiffres).mockResolvedValue({ scrutins: 10 });
        mock(groupesGateway.getGroupesCards).mockResolvedValue([]);
    });

    it("lit le haut de la page pour la législature en cours, et seulement lui", async () => {
        const data = await getHomeData();

        expect(data).toEqual({ legislature: L17, legislatures: [L17], groupes: [], chiffres: { scrutins: 10 } });
        expect(groupesGateway.getGroupesCards).toHaveBeenCalledWith(17);
        expect(legislaturesGateway.getChiffres).toHaveBeenCalledWith(17);
    });

    it("un bloc en erreur vaut null (le client le rechargera), les autres sont lus", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        mock(legislaturesGateway.getChiffres).mockRejectedValue(new Error("500"));
        mock(groupesGateway.getGroupesCards).mockRejectedValue(new Error("down"));

        const data = await getHomeData();

        expect(data.chiffres).toBeNull();
        expect(data.groupes).toBeNull();
        expect(data.legislatures).toEqual([L17]);
    });

    it("sans législature en cours : rien d'autre n'est lu", async () => {
        mock(legislaturesGateway.getCurrent).mockResolvedValue(null);

        const data = await getHomeData();

        expect(data.legislature).toBeNull();
        expect(data.chiffres).toBeNull();
        expect(groupesGateway.getGroupesCards).not.toHaveBeenCalled();
        expect(legislaturesGateway.getChiffres).not.toHaveBeenCalled();
    });
});
