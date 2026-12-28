import type { AppError } from "@/app/_shared/result-pattern/app-error";
import type { Result } from "@/app/_shared/result-pattern/result";
import type { RawStatData } from "@/app/_shared/statistics/raw-stat-data.types";
import type { StatisticEntity, StatisticQuery } from "@/app/domains/assistant/entities/statistic.entity";

export interface IStatisticRepository {
    list(): StatisticEntity[];
    /** Rend un `Result` : la statistique est calculée par le use-case de son domaine. */
    read(id: string, query: StatisticQuery): Promise<Result<RawStatData, AppError>>;
}
