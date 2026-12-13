/**
 * @jest-environment node
 */

const ok = <T,>(data: T) => ({ success: true as const, data });

jest.mock("@/app/domains/legislatures/use-cases/get-current-legislature.use-case", () => ({ getCurrentLegislatureUseCase: jest.fn() }));
jest.mock("@/app/domains/legislatures/use-cases/get-all-legislatures.use-case", () => ({ getAllLegislaturesUseCase: jest.fn() }));
jest.mock("@/app/domains/legislatures/use-cases/get-legislature-chiffres.use-case", () => ({ getLegislatureChiffresUseCase: jest.fn() }));
jest.mock("@/app/domains/groupes/use-cases/get-groupe-cards.use-case", () => ({ getGroupeCardsUseCase: jest.fn() }));

import { getHomeData } from "@/app/home-data";
import { getCurrentLegislatureUseCase } from "@/app/domains/legislatures/use-cases/get-current-legislature.use-case";
import { getAllLegislaturesUseCase } from "@/app/domains/legislatures/use-cases/get-all-legislatures.use-case";
import { getLegislatureChiffresUseCase } from "@/app/domains/legislatures/use-cases/get-legislature-chiffres.use-case";
import { getGroupeCardsUseCase } from "@/app/domains/groupes/use-cases/get-groupe-cards.use-case";

const L17 = { id: 17, number: 17, startDate: "2024-07-18", endDate: null };
const mock = (fn: unknown) => fn as jest.Mock;

describe("getHomeData", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mock(getCurrentLegislatureUseCase).mockResolvedValue(ok(L17));
        mock(getAllLegislaturesUseCase).mockResolvedValue(ok([L17]));
        mock(getLegislatureChiffresUseCase).mockResolvedValue(ok({ scrutins: 10 }));
        mock(getGroupeCardsUseCase).mockResolvedValue(ok([]));
    });

    it("lit le haut de la page pour la législature en cours, et seulement lui", async () => {
        const data = await getHomeData();

        expect(data).toEqual({ legislature: L17, legislatures: [L17], groupes: [], chiffres: { scrutins: 10 } });
        expect(getGroupeCardsUseCase).toHaveBeenCalledWith(expect.anything(), 17);
        expect(getLegislatureChiffresUseCase).toHaveBeenCalledWith(expect.anything(), 17, expect.any(String));
    });

    it("un bloc en erreur vaut null (le client le rechargera), les autres sont lus", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        mock(getLegislatureChiffresUseCase).mockResolvedValue({ success: false, error: "DB_ERROR" });
        mock(getGroupeCardsUseCase).mockRejectedValue(new Error("down"));

        const data = await getHomeData();

        expect(data.chiffres).toBeNull();
        expect(data.groupes).toBeNull();
        expect(data.legislatures).toEqual([L17]);
    });

    it("sans législature en cours : rien d'autre n'est lu", async () => {
        mock(getCurrentLegislatureUseCase).mockResolvedValue({ success: false, error: "NOT_FOUND" });

        const data = await getHomeData();

        expect(data.legislature).toBeNull();
        expect(data.chiffres).toBeNull();
        expect(getGroupeCardsUseCase).not.toHaveBeenCalled();
        expect(getLegislatureChiffresUseCase).not.toHaveBeenCalled();
    });
});