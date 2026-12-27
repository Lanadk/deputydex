import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { assertNever } from "@/app/_shared/utils/assert-never";
import { SEARCH_PAGE_SIZE } from "@/app/domains/search/constants/search.constants";
import {
  DeputyCountDTO,
  SearchResultDTO,
} from "@/app/domains/search/dto/search-result.dto";
import { LexiconEntity } from "@/app/domains/search/entities/lexicon.entity";
import {
  DetectedCriteria,
  Detection,
} from "@/app/domains/search/references/query-dictionary";
import {
  SearchFilters,
  SearchPeriod,
} from "@/app/domains/search/filters/search.filters";
import { mapEntityToSearchHitDTO } from "@/app/domains/search/mappers/search-hit.mapper";
import { deputyName } from "@/app/domains/search/mappers/search-options.mapper";
import { ISearchLexiconRepository } from "@/app/domains/search/repositories/ISearchLexiconRepository";
import { ISearchRepository } from "@/app/domains/search/repositories/ISearchRepository";
import {
  Interpretation,
  interpretQueryUseCase,
} from "@/app/domains/search/use-cases/interpret-query.use-case";

const SECONDS_PER_DAY = 86_400;
const TOP_DEPUTIES = 8;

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
  return days === null
    ? null
    : (Math.floor(now.getTime() / 1000 / SECONDS_PER_DAY) - days) *
        SECONDS_PER_DAY;
}

/** Ce qui est cherché : la phrase telle quelle, ou ce qui en a été compris. */
function understand(
  { query, literal }: SearchFilters,
  lexicon: LexiconEntity,
  now: Date,
): Interpretation {
  return literal
    ? {
        text: query,
        groups: [],
        deputy: null,
        wantsDeputies: false,
        detections: [],
        notices: [],
      }
    : interpretQueryUseCase(query, lexicon, now);
}

/** Les filtres choisis, complétés par ce que dit la phrase : un choix explicite l'emporte. */
function applyDetections(
  filters: SearchFilters,
  detections: Detection[],
  now: Date,
) {
  const chosen: Record<keyof DetectedCriteria, boolean> = {
    type: filters.type !== null,
    legislature: filters.legislature !== null,
    answered: filters.answered !== null,
    sort: filters.sort !== "relevance",
    since: filters.period !== "all",
    until: filters.period !== "all",
  };
  const applied = detections.filter(({ criteria }) =>
    Object.keys(criteria).every(
      (key) => !chosen[key as keyof DetectedCriteria],
    ),
  );
  const detected: DetectedCriteria = Object.assign(
    {},
    ...applied.map(({ criteria }) => criteria),
  );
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

function toTopDeputies(
  counts: { uid: string; count: number }[],
  lexicon: LexiconEntity,
): DeputyCountDTO[] {
  const byUid = new Map(lexicon.deputies.map((deputy) => [deputy.id, deputy]));
  return counts
    .flatMap(({ uid, count }) => {
      const deputy = byUid.get(uid);
      return deputy
        ? [{ uid, count, name: deputyName(deputy), group: deputy.currentGroup }]
        : [];
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "fr"))
    .slice(0, TOP_DEPUTIES);
}

export async function searchUseCase(
  repository: ISearchRepository,
  lexiconRepository: ISearchLexiconRepository,
  filters: SearchFilters,
  now: Date = new Date(),
): Promise<Result<SearchResultDTO, "DB_ERROR">> {
  const page = { page: filters.page, pageSize: SEARCH_PAGE_SIZE };
  // Rien à chercher : le moteur renverrait tous ses documents.
  if (!filters.query) {
    return ok({
      items: [],
      total: 0,
      pageCount: 1,
      ...page,
      interpretation: null,
      topDeputies: [],
    });
  }

  const known = await fromRepository(() => lexiconRepository.getLexicon());
  if (isErr(known)) return known;
  const lexicon = known.data;
  const interpretation = understand(filters, lexicon, now);
  const { criteria, labels } = applyDetections(
    filters,
    interpretation.detections,
    now,
  );
  // Un filtre choisi à la main l'emporte sur ce qui a été déduit de la phrase.
  const chosen = lexicon.groups.filter((group) => group.id === filters.group);
  const groups = chosen.length > 0 ? chosen : interpretation.groups;
  const actorUid = filters.deputy ?? interpretation.deputy?.id ?? null;

  const read = await fromRepository(() =>
    repository.search({
      text: interpretation.text,
      page: filters.page,
      ...criteria,
      groupCodes: groups.flatMap((group) => group.codes),
      actorUid,
      countAuthors: interpretation.wantsDeputies && actorUid === null,
    }),
  );
  if (isErr(read)) return read;
  const { hits, total, authorCounts } = read.data;

  const { deputy, notices, text } = interpretation;
  const deduced =
    labels.length > 0 ||
    interpretation.groups.length > 0 ||
    deputy !== null ||
    notices.length > 0 ||
    text !== filters.query;

  return ok({
    items: hits.map(mapEntityToSearchHitDTO),
    total,
    pageCount: Math.max(1, Math.ceil(total / SEARCH_PAGE_SIZE)),
    ...page,
    interpretation: deduced
      ? {
          groups: interpretation.groups.map(({ id, label }) => ({ id, label })),
          deputy: deputy && { uid: deputy.id, name: deputyName(deputy) },
          labels,
          text,
          notices,
        }
      : null,
    topDeputies: toTopDeputies(authorCounts, lexicon),
  });
}
