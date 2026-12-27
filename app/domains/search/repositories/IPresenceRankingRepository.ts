import type { PresenceRateEntity } from "@/app/domains/search/entities/presence-rate.entity";

/** Une année civile, ou une législature entière. */
export type PresencePeriod = { year: number } | { legislature: number };

export interface IPresenceRankingRepository {
    getRates(period: PresencePeriod): Promise<PresenceRateEntity[]>;
    /** Les législatures dont la base a les données. */
    getLegislatures(): Promise<number[]>;
}
