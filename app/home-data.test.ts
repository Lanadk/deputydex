/**
 * @jest-environment node
 */

const ok = <T,>(data: T) => ({ success: true as const, data });

jest.mock("@/app/domains/legislatures/use-cases/get-current-legislature.use-case", () => ({ getCurrentLegislatureUseCase: jest.fn() }));
jest.mock("@/app/domains/legislatures/use-cases/get-all-legislatures.use-case", () => ({ getAllLegislaturesUseCase: jest.fn() }));
jest.mock("@/app/domains/legislatures/use-cases/get-legislature-chiffres.use-case", () => ({ getLegislatureChiffresUseCase: jest.fn() }));
jest.mock("@/app/domains/groupes/use-cases/get-groupe-cards.use-case", () => ({ getGroupeCardsUseCase: jest.fn() }));
jest.mock("@/app/domains/scrutins/use-cases/get-scrutins-list.use-case", () => ({ getScrutinsListUseCase: jest.fn() }));
jest.mock("@/app/domains/deputes/use-cases/get-deputes-tendances.use-case", () => ({ getDeputesTendancesUseCase: jest.fn() }));
jest.mock("@/app/domains/scrutins/use-cases/get-scrutin-plus-serre.use-case", () => ({ getScrutinPlusSerreUseCase: jest.fn() }));
jest.mock("@/app/api/statistics/_handlers/stat-handlers.registry", () => ({
    STAT_HANDLERS: {
        votes: { positions: jest.fn() },
        scrutins: { participation: jest.fn() },
        legislatures: { "presence-moyenne-deputes-presents": jest.fn() },
    },
}));

import { getHomeData } from "@/app/home-data";
import { getCurrentLegislatureUseCase } from "@/app/domains/legislatures/use-cases/get-current-legislature.use-case";
import { getAllLegislaturesUseCase } from "@/app/domains/legislatures/use-cases/get-all-legislatures.use-case";
import { getLegislatureChiffresUseCase } from "@/app/domains/legislatures/use-cases/get-legislature-chiffres.use-case";
import { getGroupeCardsUseCase } from "@/app/domains/groupes/use-cases/get-groupe-cards.use-case";
import { getScrutinsListUseCase } from "@/app/domains/scrutins/use-cases/get-scrutins-list.use-case";
import { getDeputesTendancesUseCase } from "@/app/domains/deputes/use-cases/get-deputes-tendances.use-case";
import { getScrutinPlusSerreUseCase } from "@/app/domains/scrutins/use-cases/get-scrutin-plus-serre.use-case";
import { STAT_HANDLERS } from "@/app/api/statistics/_handlers/stat-handlers.registry";
import { HOME_DERNIERS_VOTES } from "@/app/(ui)/components/home/home-mois.helpers";

const L17 = { id: 17, number: 17, startDate: "2024-07-18", endDate: null };
const POSITIONS = { shape: "distribution", items: [{ label: "Pour", value: 3 }] };
const PARTICIPATION = { shape: "timeseries", points: [{ label: "2024-07", value: 60 }] };
const PRESENCE = { shape: "timeseries", points: [{ label: "2024-07-18", value: 420 }] };
const TENDANCES = { scrutins: 3, assidu: { depute: { deputeUID: "PA1" }, valeur: 40 } };
const positions = () => STAT_HANDLERS.votes!.positions as jest.Mock;
const participation = () => STAT_HANDLERS.scrutins!.participation as jest.Mock;
const presence = () => STAT_HANDLERS.legislatures!["presence-moyenne-deputes-presents"] as jest.Mock;
const DERNIERS = { items: [], total: 0, page: 1, pageSize: HOME_DERNIERS_VOTES, pageCount: 0 };
const mock = (fn: unknown) => fn as jest.Mock;

describe("getHomeData", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mock(getCurrentLegislatureUseCase).mockResolvedValue(ok(L17));
        mock(getAllLegislaturesUseCase).mockResolvedValue(ok([L17]));
        mock(getLegislatureChiffresUseCase).mockResolvedValue(ok({ scrutins: 10 }));
        mock(getGroupeCardsUseCase).mockResolvedValue(ok([]));
        mock(getScrutinsListUseCase).mockResolvedValue(ok(DERNIERS));
        mock(getDeputesTendancesUseCase).mockResolvedValue(ok(TENDANCES));
        mock(getScrutinPlusSerreUseCase).mockResolvedValue(ok({ scrutin: null, ecart: null }));
        presence().mockResolvedValue(ok(PRESENCE));
        positions().mockResolvedValue(ok(POSITIONS));
        participation().mockResolvedValue(ok(PARTICIPATION));
    });

    it("lit tout pour la législature en cours", async () => {
        const data = await getHomeData();

        expect(data.legislature).toEqual(L17);
        expect(data.chiffres).toEqual({ scrutins: 10 });
        expect(data.derniers).toEqual(DERNIERS);
        expect(data.tendances).toEqual(TENDANCES);
        expect(data.plusSerre).toEqual({ scrutin: null, ecart: null });
        expect(data.positions).toEqual(POSITIONS);
        expect(data.participation).toEqual(PARTICIPATION);
        expect(positions()).toHaveBeenCalledWith({ filters: { legislature: 17 } });
        expect(data.presence).toEqual(PRESENCE);
        expect(presence()).toHaveBeenCalledWith({ filters: { legislature: 17 } });
        expect(getGroupeCardsUseCase).toHaveBeenCalledWith(expect.anything(), 17);
        expect(getScrutinsListUseCase).toHaveBeenCalledWith(
            expect.anything(),
            expect.objectContaining({ legislature: 17, pageSize: HOME_DERNIERS_VOTES }),
        );
    });

    it("un bloc en erreur vaut null (le client le rechargera), les autres sont lus", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        mock(getLegislatureChiffresUseCase).mockResolvedValue({ success: false, error: "DB_ERROR" });
        mock(getGroupeCardsUseCase).mockRejectedValue(new Error("down"));

        const data = await getHomeData();

        expect(data.chiffres).toBeNull();
        expect(data.groupes).toBeNull();
        expect(data.derniers).not.toBeNull();
    });

    it("sans législature en cours : rien d'autre n'est lu", async () => {
        mock(getCurrentLegislatureUseCase).mockResolvedValue({ success: false, error: "NOT_FOUND" });

        const data = await getHomeData();

        expect(data.legislature).toBeNull();
        expect(data.derniers).toBeNull();
        expect(getScrutinsListUseCase).not.toHaveBeenCalled();
        expect(data.presence).toBeNull();
        expect(presence()).not.toHaveBeenCalled();
    });
});
