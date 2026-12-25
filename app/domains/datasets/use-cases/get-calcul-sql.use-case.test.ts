import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import { getCalculSqlUseCase } from "@/app/domains/datasets/use-cases/get-calcul-sql.use-case";

const depot = (getSql: jest.Mock) => ({ getSql });

describe("getCalculSqlUseCase", () => {
    it("rend le contenu d'un fichier autorisé", async () => {
        const getSql = jest.fn().mockResolvedValue("SELECT 1");

        const result = await getCalculSqlUseCase(depot(getSql), CALCUL_SQL.presenceJour);

        expect(result).toEqual({ success: true, data: { fichier: CALCUL_SQL.presenceJour, sql: "SELECT 1" } });
    });

    it("refuse tout autre chemin sans rien lire", async () => {
        const getSql = jest.fn();

        const result = await getCalculSqlUseCase(depot(getSql), "../../secret.sql");

        expect(result).toEqual({ success: false, error: "INVALID_INPUT" });
        expect(getSql).not.toHaveBeenCalled();
    });

    it("distingue un fichier absent d'une lecture en échec", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});

        expect(await getCalculSqlUseCase(depot(jest.fn().mockResolvedValue(null)), CALCUL_SQL.presenceJour))
            .toEqual({ success: false, error: "NOT_FOUND" });
        expect(await getCalculSqlUseCase(depot(jest.fn().mockRejectedValue(new Error("réseau"))), CALCUL_SQL.presenceJour))
            .toEqual({ success: false, error: "DB_ERROR" });
    });
});
