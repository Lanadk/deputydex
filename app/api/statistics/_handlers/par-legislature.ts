import { err, isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { AppError } from "@/app/_shared/result-pattern/app-error";
import { StatHandler } from "@/app/api/statistics/_handlers/stat-handler.types";
import { RawStatData } from "@/app/_shared/statistics/raw-stat-data.types";

/** Une stat lue dans ce que rend un use-case pour la législature choisie, qui est obligatoire. */
export function parLegislature<T>(lire: (legislature: number) => Promise<Result<T, AppError>>) {
    return (versStat: (dto: T) => RawStatData): StatHandler => async ({ filters }) => {
        const legislature = Number(filters?.legislature);
        if (!Number.isInteger(legislature) || legislature <= 0) return err("INVALID_INPUT");
        const result = await lire(legislature);
        return isErr(result) ? result : ok(versStat(result.data));
    };
}
