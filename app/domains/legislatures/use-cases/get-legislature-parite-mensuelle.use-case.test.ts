import { getLegislaturePariteMensuelleUseCase, sortParitePoints } from "@/app/domains/legislatures/use-cases/get-legislature-parite-mensuelle.use-case";

const row = (date: string, percent: number) => ({ date_point: new Date(date), pct_femmes: percent, pct_femmes_moyen: 40.2, terminee: true });

describe("getLegislaturePariteMensuelleUseCase", () => {
    beforeEach(() => jest.spyOn(console, "error").mockImplementation(() => {}));

    it("trie les points par date", () => {
        const points = [{ date: "2022-06-21", percent: 42 }, { date: "2017-06-21", percent: 38.8 }];

        expect(sortParitePoints(points).map((point) => point.date)).toEqual(["2017-06-21", "2022-06-21"]);
    });

    it("rend la moyenne et les points", async () => {
        const repository = { getPariteMensuelle: jest.fn().mockResolvedValue([row("2022-06-21", 42), row("2017-06-21", 38.8)]) };

        expect(await getLegislaturePariteMensuelleUseCase(repository, 15)).toEqual({
            success: true,
            data: {
                isOver: true,
                averagePercent: 40.2,
                points: [{ date: "2017-06-21", percent: 38.8 }, { date: "2022-06-21", percent: 42 }],
            },
        });
    });

    it("NOT_FOUND sans aucun point", async () => {
        const repository = { getPariteMensuelle: jest.fn().mockResolvedValue([]) };

        expect(await getLegislaturePariteMensuelleUseCase(repository, 99)).toEqual({ success: false, error: "NOT_FOUND" });
    });

    it("DB_ERROR si la base est indisponible", async () => {
        const repository = { getPariteMensuelle: jest.fn().mockRejectedValue(new Error("DB down")) };

        expect(await getLegislaturePariteMensuelleUseCase(repository, 15)).toEqual({ success: false, error: "DB_ERROR" });
    });
});
