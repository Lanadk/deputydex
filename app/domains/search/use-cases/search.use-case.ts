import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { assertNever } from "@/app/_shared/utils/assert-never";
import { SEARCH_PAGE_SIZE } from "@/app/domains/search/constants/search.constants";
import { BreakdownDTO, DeputyCountDTO, SearchResultDTO } from "@/app/domains/search/dto/search-result.dto";
import { LexiconEntity } from "@/app/domains/search/entities/lexicon.entity";
import { SearchFacet, SearchFilters, SearchPeriod } from "@/app/domains/search/filters/search.filters";
import { mapEntityToSearchHitDTO } from "@/app/domains/search/mappers/search-hit.mapper";
import { deputyName } from "@/app/domains/search/mappers/search-options.mapper";
import { DetectedCriteria, Detection } from "@/app/domains/search/references/query-dictionary";
import { ISearchLexiconRepository } from "@/app/domains/search/repositories/ISearchLexiconRepository";
import { FacetCounts, ISearchRepository } from "@/app/domains/search/repositories/ISearchRepository";
import {
    asTyped,
    Breakdown,
    Interpretation,
    interpretQueryUseCase,
} from "@/app/domains/search/use-cases/interpret-query.use-case";

const SECONDS_PER_DAY = 86_400;
const TOP_DEPUTIES = 8;
const MAX_TOP_DEPUTIES = 30;
const BREAKDOWN_ROWS = 12;

function periodInDays(period: SearchPeriod): number | null {
    switch (period) {
        case "all":
            return null;
        case "month":
            return 30;
        case "year":
            return 365;
        case "two-years":
            return 730;
        default:
            return assertNever(period);
    }
}

/** Début de la période, à minuit UTC comme les dates de l'index. */
export function periodStart(period: SearchPeriod, now: Date): number | null {
    const days = periodInDays(period);
    return days === null ? null : (Math.floor(now.getTime() / 1000 / SECONDS_PER_DAY) - days) * SECONDS_PER_DAY;
}

/** Les filtres choisis, complétés par ce que dit la phrase : un choix explicite l'emporte. */
function applyDetections(filters: SearchFilters, detections: Detection[], now: Date) {
    const chosen: Record<keyof DetectedCriteria, boolean> = {
        type: filters.type !== null,
        legislature: filters.legislature !== null,
        answered: filters.answered !== null,
        sort: filters.sort !== "relevance",
        since: filters.period !== "all",
        until: filters.period !== "all",
    };
    const applied = detections.filter(({ criteria }) =>
        Object.keys(criteria).every((key) => !chosen[key as keyof DetectedCriteria]),
    );
    const detected: DetectedCriteria = Object.assign({}, ...applied.map(({ criteria }) => criteria));
    return {
        labels: applied.map(({ label }) => label),
        criteria: {
            type: detected.type ?? filters.type,
            legislature: detected.legislature ?? filters.legislature,
            answered: detected.answered ?? filters.answered,
            sort: detected.sort ?? filters.sort,
            since: detected.since ?? periodStart(filters.period, now),
            until: detected.until ?? null,
        },
    };
}

/** Les auteurs retenus : `null` pour tous, vide quand personne ne répond aux critères. */
function authorsOf(filters: SearchFilters, interpretation: Interpretation, lexicon: LexiconEntity): string[] | null {
    const named = filters.deputy ?? interpretation.deputy?.id;
    if (named) return [named];
    const { criteria } = interpretation;
    if (criteria.length === 0) return null;
    return lexicon.deputies
        .filter((deputy) => criteria.every((criterion) => criterion.accepts(deputy)))
        .map((deputy) => deputy.id);
}

function toTopDeputies(facets: FacetCounts, lexicon: LexiconEntity, limit: number): DeputyCountDTO[] {
    const byUid = new Map(lexicon.deputies.map((deputy) => [deputy.id, deputy]));
    return (facets.authors ?? [])
        .flatMap(({ value, count }) => {
            const deputy = byUid.get(value);
            return deputy ? [{ uid: value, count, name: deputyName(deputy), group: deputy.currentGroup }] : [];
        })
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "fr"))
        .slice(0, limit);
}

function toBreakdown(breakdown: Breakdown, facets: FacetCounts, lexicon: LexiconEntity): BreakdownDTO {
    const counts = facets[breakdown] ?? [];
    switch (breakdown) {
        case "years":
            return {
                title: "Par année",
                rows: counts
                    .map(({ value, count }) => ({ label: value, count }))
                    .sort((a, b) => a.label.localeCompare(b.label)),
            };
        case "ministries":
            return {
                title: "Ministères les plus interrogés",
                rows: counts.slice(0, BREAKDOWN_ROWS).map(({ value, count }) => ({ label: value, count })),
            };
        case "groups":
            // Les codes d'une même famille sont additionnés.
            return {
                title: "Par groupe",
                rows: lexicon.groups
                    .map((group) => ({
                        label: group.label,
                        count: counts
                            .filter(({ value }) => group.codes.includes(value))
                            .reduce((sum, { count }) => sum + count, 0),
                    }))
                    .filter((row) => row.count > 0)
                    .sort((a, b) => b.count - a.count)
                    .slice(0, BREAKDOWN_ROWS),
            };
        default:
            return assertNever(breakdown);
    }
}

export async function searchUseCase(
    repository: ISearchRepository,
    lexiconRepository: ISearchLexiconRepository,
    filters: SearchFilters,
    now: Date = new Date(),
): Promise<Result<SearchResultDTO, "DB_ERROR">> {
    const page = { page: filters.page, pageSize: SEARCH_PAGE_SIZE };
    const nothing = { items: [], total: 0, pageCount: 1, ...page, topDeputies: [], breakdowns: [] };
    // Rien à chercher : le moteur renverrait tous ses documents.
    if (!filters.query) return ok({ ...nothing, interpretation: null });

    const known = await fromRepository(() => lexiconRepository.getLexicon());
    if (isErr(known)) return known;
    const lexicon = known.data;
    const interpretation = filters.literal
        ? asTyped(filters.query)
        : interpretQueryUseCase(filters.query, lexicon, now);
    const { criteria, labels } = applyDetections(filters, interpretation.detections, now);
    // Un filtre choisi à la main l'emporte sur ce qui a été déduit de la phrase.
    const chosen = lexicon.groups.filter((group) => group.id === filters.group);
    const groups = chosen.length > 0 ? chosen : interpretation.groups;
    const actorUids = authorsOf(filters, interpretation, lexicon);

    const { deputy, notices, text, destinations, ministries, ministryLabel } = interpretation;
    const authorLabels = [
        ...(filters.deputy || deputy ? [] : interpretation.criteria.map((criterion) => criterion.label)),
        ...(ministryLabel ? [ministryLabel] : []),
    ];
    const deduced =
        labels.length > 0 ||
        authorLabels.length > 0 ||
        interpretation.groups.length > 0 ||
        deputy !== null ||
        notices.length > 0 ||
        destinations.length > 0 ||
        text !== filters.query;
    const understood = deduced
        ? {
              groups: interpretation.groups.map(({ id, label }) => ({ id, label })),
              deputy: deputy && { uid: deputy.id, name: deputyName(deputy) },
              labels: [...authorLabels, ...labels],
              text,
              notices,
              destinations,
          }
        : null;
    // Aucun député ne remplit les critères : inutile d'interroger le moteur.
    if (actorUids?.length === 0) return ok({ ...nothing, interpretation: understood });

    const wantsAuthors = interpretation.wantsDeputies && !(filters.deputy || deputy);
    const facets: SearchFacet[] = [...interpretation.breakdowns, ...(wantsAuthors ? ["authors" as const] : [])];
    const read = await fromRepository(() =>
        repository.search({
            text,
            page: filters.page,
            ...criteria,
            groupCodes: groups.flatMap((group) => group.codes),
            actorUids,
            ministries,
            facets,
        }),
    );
    if (isErr(read)) return read;
    const { hits, total } = read.data;

    return ok({
        items: hits.map(mapEntityToSearchHitDTO),
        total,
        pageCount: Math.max(1, Math.ceil(total / SEARCH_PAGE_SIZE)),
        ...page,
        interpretation: understood,
        topDeputies: toTopDeputies(
            read.data.facets,
            lexicon,
            Math.min(interpretation.top ?? TOP_DEPUTIES, MAX_TOP_DEPUTIES),
        ),
        breakdowns: interpretation.breakdowns
            .map((breakdown) => toBreakdown(breakdown, read.data.facets, lexicon))
            .filter((breakdown) => breakdown.rows.length > 0),
    });
}
