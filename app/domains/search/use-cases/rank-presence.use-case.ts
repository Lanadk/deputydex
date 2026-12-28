import type { RankingDTO } from "@/app/domains/search/dto/search-result.dto";
import type { PresenceRateEntity } from "@/app/domains/search/entities/presence-rate.entity";
import type { PresencePeriod } from "@/app/domains/search/repositories/IPresenceRankingRepository";
import type { RankingRequest } from "@/app/domains/search/use-cases/detect-ranking.use-case";

export const RANKING_ROWS = 15;
const MAX_ROWS = 30;
/** Un mandat de quelques jours donne des taux sans signification. */
const MIN_SHARE_OF_DAYS = 1 / 3;

/**
 * Les députés que l'on peut comparer : un mandat assez long et, pour la participation, hors présidence
 * de l'Assemblée. Qui préside ne vote presque jamais : son taux vaut 100 % ou 0 % selon que ses
 * non-votes sont publiés ou non. Même exclusion que le score d'activité.
 */
export function comparableRates(rates: PresenceRateEntity[], measure: RankingRequest["measure"]): PresenceRateEntity[] {
    const threshold = Math.max(0, ...rates.map((rate) => rate.expectedDays)) * MIN_SHARE_OF_DAYS;
    return rates.filter((rate) => rate.expectedDays >= threshold && !(measure === "participation" && rate.presidedAssembly));
}

type Options = {
    period: PresencePeriod;
    /** Vide : tous les groupes. */
    groupCodes: string[];
    /** `null` : tous les députés. */
    actorUids: string[] | null;
    top: number | null;
};

const periodLabel = (period: PresencePeriod) =>
    "year" in period ? `en ${period.year}` : `sur la ${period.legislature}e législature`;

function titleOf({ measure, order }: RankingRequest): string {
    if (measure === "participation") {
        return `Députés qui ont le ${order === "lowest" ? "moins" : "plus"} voté`;
    }
    return order === "lowest" ? "Députés les plus absents" : "Députés les plus présents";
}

export function rankPresenceUseCase(
    rates: PresenceRateEntity[],
    request: RankingRequest,
    { period, groupCodes, actorUids, top }: Options,
): RankingDTO {
    const { measure, order } = request;
    // Demander les absents, c'est lire le complément du taux de présence.
    const asAbsence = measure === "presence" && order === "lowest";
    const unit = measure === "participation" ? "de participation" : asAbsence ? "d'absence" : "de présence";

    const rows = comparableRates(rates, measure)
        .filter((rate) => groupCodes.length === 0 || groupCodes.includes(rate.groupCode ?? ""))
        .filter((rate) => actorUids === null || actorUids.includes(rate.uid))
        .flatMap((rate) => {
            const value = rate[measure];
            return value === null ? [] : [{ rate, value }];
        })
        .sort((a, b) => (order === "lowest" ? a.value - b.value : b.value - a.value))
        .slice(0, Math.min(top ?? RANKING_ROWS, MAX_ROWS))
        .map(({ rate, value }) => ({
            uid: rate.uid,
            name: [rate.firstName, rate.lastName].filter(Boolean).join(" "),
            group: rate.groupCode,
            rate: asAbsence ? Math.round((100 - value) * 10) / 10 : value,
        }));

    return { title: `${titleOf(request)} ${periodLabel(period)}`, unit, rows };
}
