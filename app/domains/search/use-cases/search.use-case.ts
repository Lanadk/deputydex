import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { assertNever } from "@/app/_shared/utils/assert-never";
import { SEARCH_PAGE_SIZE } from "@/app/domains/search/constants/search.constants";
import { BreakdownDTO, DeputyCountDTO, SearchResultDTO } from "@/app/domains/search/dto/search-result.dto";
import { LexiconEntity } from "@/app/domains/search/entities/lexicon.entity";
import type { SearchHitEntity } from "@/app/domains/search/entities/search-hit.entity";
import { SearchFacet, SearchFilters, SearchKind, SearchPeriod } from "@/app/domains/search/filters/search.filters";
import { mapEntityToSearchHitDTO } from "@/app/domains/search/mappers/search-hit.mapper";
import { deputyName } from "@/app/domains/search/mappers/search-options.mapper";
import { DetectedCriteria, Detection, legislatureAt } from "@/app/domains/search/references/query-dictionary";
import { kindsFor, SECTION_ORDER } from "@/app/domains/search/references/search-kinds";
import { ISearchLexiconRepository } from "@/app/domains/search/repositories/ISearchLexiconRepository";
import type {
    IPresenceRankingRepository,
    PresencePeriod,
} from "@/app/domains/search/repositories/IPresenceRankingRepository";
import type { IDeputeListRepository } from "@/app/domains/deputes/repositories/IDeputeListRepository";
import { answerFactUseCase } from "@/app/domains/search/use-cases/answer-fact.use-case";
import { findVotersUseCase, VoteRepository } from "@/app/domains/search/use-cases/find-voters.use-case";
import { listDeputiesUseCase } from "@/app/domains/search/use-cases/list-deputies.use-case";
import { rankPresenceUseCase } from "@/app/domains/search/use-cases/rank-presence.use-case";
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
const SECTION_SIZE = 4;
/** Parmi les scrutins trouvés, ceux où chercher les votes sur un texte entier. */
const VOTER_CANDIDATES = 100;
/** Les contenus qu'on partage : signés ou votés à plusieurs, ou débattus ensemble. */
const SHARED_KINDS: SearchKind[] = ["amendments", "speeches", "ballots", "dossiers"];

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
        kind: filters.kind !== null,
        outcome: filters.outcome !== null,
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
            kind: detected.kind ?? filters.kind,
            outcome: detected.outcome ?? filters.outcome,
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

/** Une année civile si les dates demandées en couvrent exactement une ; sinon la législature. */
function presencePeriod(since: number | null, until: number | null, legislature: number): PresencePeriod {
    if (since !== null && until !== null) {
        const year = new Date(since * 1000).getUTCFullYear();
        if (since === Date.UTC(year, 0, 1) / 1000 && until === Date.UTC(year, 11, 31) / 1000) return { year };
    }
    return { legislature };
}

export async function searchUseCase(
    repository: ISearchRepository,
    lexiconRepository: ISearchLexiconRepository,
    presenceRepository: IPresenceRankingRepository,
    deputeListRepository: IDeputeListRepository,
    filters: SearchFilters,
    now: Date = new Date(),
    voteRepository: VoteRepository | null = null,
): Promise<Result<SearchResultDTO, "DB_ERROR">> {
    const page = { page: filters.page, pageSize: SEARCH_PAGE_SIZE };
    const nothing = { items: [], total: 0, pageCount: 1, ...page, topDeputies: [], breakdowns: [], ranking: null, dossier: null, sections: [], deputyChoices: null, voters: null };
    // Rien à chercher : le moteur renverrait tous ses documents.
    if (!filters.query && !filters.dossier) return ok({ ...nothing, interpretation: null });

    const known = await fromRepository(() => lexiconRepository.getLexicon());
    if (isErr(known)) return known;
    const lexicon = known.data;
    const interpretation = filters.literal || !filters.query
        ? asTyped(filters.query)
        : interpretQueryUseCase(filters.query, lexicon, now);
    const applied = applyDetections(filters, interpretation.detections, now);
    const { labels } = applied;
    const { kind, ...criteria } = applied.criteria;
    // Le député de la phrase est le sujet : les filtres le précisent, ils ne le remplacent pas.
    const subject = interpretation.deputy;
    const picked = subject ? { ...filters, deputy: null, group: null } : filters;
    const companion = subject && filters.with !== subject.id ? filters.with : null;
    // Un filtre choisi à la main l'emporte sur ce qui a été déduit de la phrase.
    const chosen = lexicon.groups.filter((group) => group.id === picked.group);
    const groups = chosen.length > 0 ? chosen : interpretation.groups;
    const actorUids = authorsOf(picked, interpretation, lexicon);
    // « en 2024 » désigne aussi une législature, pour les graphiques qui ne connaissent qu'elle.
    const legislature = criteria.legislature ?? (criteria.until === null ? null : legislatureAt(criteria.until));
    // Lues dans la base : charger une législature de plus suffit pour qu'elle soit reconnue.
    const available = await fromRepository(() => presenceRepository.getLegislatures());
    if (isErr(available)) return available;
    const tooOld = legislature !== null && legislature < Math.min(...available.data);

    const { deputy, notices, text, destinations, charts, ranking, ministries, ministryLabel } = interpretation;
    const authorLabels = [
        ...(filters.deputy || deputy ? [] : interpretation.criteria.map((criterion) => criterion.label)),
        ...(ministryLabel ? [ministryLabel] : []),
    ];
    // Un fait ou une liste répond à toute la phrase ; un filtre choisi à la main demande des textes.
    const fact = deputy && charts.length === 0 ? answerFactUseCase(filters.query, deputy, lexicon.groups, now) : null;
    let list: ReturnType<typeof listDeputiesUseCase> | null = null;
    if (interpretation.roster && kind === null && !filters.deputy) {
        const current = legislature ?? Math.max(...available.data);
        const sitting = await fromRepository(() => deputeListRepository.getDeputesList(current));
        if (isErr(sitting)) return sitting;
        const request = { groups, criteria: interpretation.criteria };
        list = listDeputiesUseCase(sitting.data, lexicon.deputies, request);
    }
    const answer = fact ?? list?.answer ?? interpretation.reply;
    const deduced =
        answer !== null ||
        tooOld ||
        labels.length > 0 ||
        authorLabels.length > 0 ||
        interpretation.groups.length > 0 ||
        deputy !== null ||
        notices.length > 0 ||
        destinations.length > 0 ||
        charts.length > 0 ||
        ranking !== null ||
        text !== filters.query;
    const understood = deduced
        ? {
              groups: interpretation.groups.map(({ id, label }) => ({ id, label })),
              deputy: deputy && { uid: deputy.id, name: deputyName(deputy) },
              labels: [...authorLabels, ...labels],
              text,
              notices: answer
                  ? []
                  : tooOld
                    ? [...notices, "les législatures dont les données ne sont pas chargées"]
                    : notices,
              destinations,
              charts: tooOld ? [] : charts,
              answer,
              people: list?.people ?? [],
              // Sans période demandée, les graphiques montrent la législature en cours.
              legislature: legislature ?? Math.max(...available.data),
          }
        : null;
    // Un classement ne se lit pas dans les textes : le moteur n'est pas interrogé.
    if (ranking) {
        const current = Math.max(...available.data);
        const period = presencePeriod(criteria.since, criteria.until, legislature ?? current);
        const rates = await fromRepository(() => presenceRepository.getRates(period));
        if (isErr(rates)) return rates;
        const groupCodes = groups.flatMap((group) => group.codes);
        const options = { period, groupCodes, actorUids, top: interpretation.top };
        return ok({
            ...nothing,
            interpretation: understood,
            ranking: rankPresenceUseCase(rates.data, ranking, options),
        });
    }
    if (answer) return ok({ ...nothing, interpretation: understood });
    // Le graphique est toute la réponse : sans mots ni type de contenu, la liste serait quelconque.
    const drawn = understood?.charts.some((chart) => chart.sections.length > 0) ?? false;
    if (drawn && !text && kind === null && !interpretation.wantsDeputies) {
        return ok({ ...nothing, interpretation: understood });
    }
    // Aucun député ne remplit les critères : inutile d'interroger le moteur.
    if (actorUids?.length === 0 && !filters.dossier) return ok({ ...nothing, interpretation: understood });

    // « qui a voté » se répond par les votes, pas par les auteurs des textes.
    const positions = text && (kind === null || kind === "ballots") ? interpretation.voters : null;
    const wantsAuthors = !interpretation.voters && interpretation.wantsDeputies && !(filters.deputy || deputy);
    const facets: SearchFacet[] = [...interpretation.breakdowns, ...(wantsAuthors ? ["authors" as const] : [])];
    let dossier: SearchResultDTO["dossier"] = null;
    if (filters.dossier) {
        const uid = filters.dossier;
        const title = await fromRepository(() => repository.getDossierTitle(uid));
        if (isErr(title)) return title;
        dossier = { uid, title: title.data ?? "Dossier inconnu" };
    }
    const wanted = {
        ...criteria,
        dossier: filters.dossier,
        companion,
        vote: companion ? filters.vote : null,
        // Sans mots, aucune pertinence : un dossier se lit du plus récent au plus ancien.
        sort: !text && filters.dossier && criteria.sort === "relevance" ? ("recent" as const) : criteria.sort,
        groupCodes: groups.flatMap((group) => group.codes),
        actorUids,
        ministries,
        facets,
    };
    const asksVotes = interpretation.first.includes("ballots");
    const kinds = kindsFor(null, wanted, asksVotes);
    const read = (allWords: boolean) =>
        fromRepository(() => repository.overview({ text, page: 1, ...wanted, allWords, kinds }, SECTION_SIZE));
    // Tous les mots d'abord : « loi Duplomb » ne doit pas ramener tout ce qui dit « loi ».
    // Si rien ne les porte tous, le moteur en abandonne plutôt que de ne rien montrer.
    let overview = await read(true);
    if (isErr(overview)) return overview;
    const allWords = !text || overview.data.sections.some((section) => section.total > 0);
    if (!allWords) {
        overview = await read(false);
        if (isErr(overview)) return overview;
    }
    const asked = { ...wanted, allWords };
    // Un seul contenu peut répondre : autant le lister en entier.
    const listed = kind ?? (kinds.length === 1 ? kinds[0] : undefined);
    let found: { items: SearchHitEntity[]; total: number; facets: FacetCounts };
    if (listed) {
        const list = await fromRepository(() =>
            repository.search({ text, page: filters.page, ...asked, kinds: kindsFor(listed, asked, asksVotes) }),
        );
        if (isErr(list)) return list;
        found = { items: list.data.hits, total: list.data.total, facets: list.data.facets };
    } else {
        const total = overview.data.sections.reduce((sum, section) => sum + section.total, 0);
        found = { items: [], total, facets: overview.data.facets };
    }
    // Ce que la phrase suggère d'abord ; puis, d'un député, ses votes.
    const usual: SearchKind[] = actorUids?.length === 1 ? ["ballots", ...SECTION_ORDER] : SECTION_ORDER;
    const order = [...new Set([...interpretation.first, ...usual])];
    let deputyChoices: SearchResultDTO["deputyChoices"] = null;
    if (listed && (!subject || SHARED_KINDS.includes(listed))) {
        // Comptés sans le choix déjà fait, pour pouvoir en changer.
        const open = {
            ...asked,
            actorUids: authorsOf({ ...picked, deputy: null }, interpretation, lexicon),
            companion: null,
            vote: null,
            facets: [],
        };
        const counted = await fromRepository(() =>
            repository.countPeople({ text, page: 1, ...open, kinds: kindsFor(listed, open, asksVotes) }, subject !== null),
        );
        if (isErr(counted)) return counted;
        deputyChoices = toTopDeputies({ authors: counted.data }, lexicon, lexicon.deputies.length)
            .filter(({ uid }) => uid !== subject?.id)
            .map(({ uid, name, count }) => ({ uid, name, count }));
    }
    const other = lexicon.deputies.find((deputy) => deputy.id === companion);
    const names: [string, string] | null = subject && other ? [subject.lastName, other.lastName] : null;
    const toHit = (entity: SearchHitEntity) => mapEntityToSearchHitDTO(entity, names);
    const sections = order.flatMap((id) => overview.data.sections.filter((section) => section.kind === id))
        .filter((section) => section.total > 0)
        .map((section) => ({
            kind: section.kind,
            total: section.total,
            items: listed ? [] : section.hits.map(toHit),
        }));

    let voters: SearchResultDTO["voters"] = null;
    if (positions && voteRepository && filters.page === 1) {
        // Un scrutin n'a pas de groupe : celui de la phrase filtre les votants.
        const matching = await fromRepository(() =>
            repository.overview(
                { text, page: 1, ...asked, kinds: ["ballots"], groupCodes: [], actorUids: null, sort: "relevance", allWords: true },
                VOTER_CANDIDATES,
            ),
        );
        if (isErr(matching)) return matching;
        const [section] = matching.data.sections;
        if (section && section.hits.length > 0) {
            const detailed = await fromRepository(() =>
                findVotersUseCase(voteRepository, section.hits, positions, asked.groupCodes),
            );
            if (isErr(detailed)) return detailed;
            voters = { ballots: detailed.data, total: section.total };
        }
    }

    return ok({
        voters,
        items: found.items.map(toHit),
        deputyChoices,
        total: found.total,
        sections,
        pageCount: listed ? Math.max(1, Math.ceil(found.total / SEARCH_PAGE_SIZE)) : 1,
        ...page,
        // La réponse est là : « les votes » ne sont plus à signaler comme non couverts.
        interpretation: understood && voters ? { ...understood, notices: understood.notices.filter((notice) => notice !== "les votes"), charts: [] } : understood,
        ranking: null,
        dossier,
        topDeputies: toTopDeputies(found.facets, lexicon, Math.min(interpretation.top ?? TOP_DEPUTIES, MAX_TOP_DEPUTIES)),
        breakdowns: interpretation.breakdowns
            .map((breakdown) => toBreakdown(breakdown, found.facets, lexicon))
            .filter((breakdown) => breakdown.rows.length > 0),
    });
}
