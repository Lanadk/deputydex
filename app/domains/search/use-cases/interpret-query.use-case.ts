import { normalizeForSearch } from "@/app/_shared/utils/string";
import type { VotePosition } from "@/app/domains/votes/vote-position";
import type { ChartRequestDTO } from "@/app/domains/search/dto/search-result.dto";
import type {
    AliasEntity,
    DeputyEntity,
    GroupEntity,
    LexiconEntity,
} from "@/app/domains/search/entities/lexicon.entity";
import {
    consume,
    consumeMatch,
    editDistance,
    normalizedWords,
    positions,
    sentenceOf,
    take,
    Token,
    toTokens,
} from "@/app/domains/search/mappers/query-tokens.mapper";
import {
    Detection,
    KEPT_SUBJECT,
    QUERY_RULES,
    REQUEST_PATTERN,
    REQUEST_START_PATTERN,
    suggestedKinds,
} from "@/app/domains/search/references/query-dictionary";
import type { SearchKind } from "@/app/domains/search/filters/search.filters";
import { kindsFor } from "@/app/domains/search/references/search-kinds";
import {
    AVERAGE_PATTERN,
    BY_GROUP_PATTERN,
    BY_MINISTRY_PATTERN,
    COUNT_PATTERN,
    Destination,
    LEAST_PATTERN,
    PAGE_ANSWERS,
    RANKING_PATTERN,
    TOPICS,
    YEARS_PATTERN,
} from "@/app/domains/search/references/query-topics";
import {
    ACTION_CUES,
    ARTICLES,
    FILLERS,
    GROUP_CUES,
    NAME_CUES,
    QUESTION_STARTS,
    REACTOR_CUES,
} from "@/app/domains/search/references/query-words";
import { detectChartsUseCase } from "@/app/domains/search/use-cases/detect-charts.use-case";
import { ASKS_PEOPLE, ROSTER_WORDS } from "@/app/domains/search/references/query-facts";
import { ChartTarget, findChartUseCase } from "@/app/domains/search/use-cases/find-chart.use-case";
import {
    detectDeputyRankingUseCase,
    detectGroupRankingUseCase,
} from "@/app/domains/search/use-cases/detect-group-ranking.use-case";
import {
    detectRankingUseCase,
    detectUnrankedUseCase,
    RankingRequest,
} from "@/app/domains/search/use-cases/detect-ranking.use-case";
import { Authors, detectAuthorsUseCase } from "@/app/domains/search/use-cases/detect-authors.use-case";

/*
 * Comprendre une phrase sans IA : des noms connus (groupes, députés) et des
 * tournures (`references/query-*.ts`). Le principe est la prudence : au moindre
 * doute, les mots restent cherchés dans les textes, et ce qui a été déduit est
 * dit au visiteur.
 */

const MAX_NAMESAKES = 3;

export type Breakdown = "years" | "groups" | "ministries";

export type Interpretation = Authors & {
    /** Les mots qui restent à chercher. */
    text: string;
    groups: GroupEntity[];
    deputy: DeputyEntity | null;
    /** La phrase demande qui : « quels députés… ». */
    wantsDeputies: boolean;
    /** « liste des députés LFI » : des noms, pas des textes. */
    roster: boolean;
    /** « top 15 » ; `null` : le nombre habituel. */
    top: number | null;
    /** Répartitions demandées : par année, par groupe, par ministère. */
    breakdowns: Breakdown[];
    /** Dates, type de question, réponse… lus dans la phrase. */
    detections: Detection[];
    /** Les contenus suggérés sans être nommés : ils passent en premier. */
    first: SearchKind[];
    /** « qui a voté contre… » : les positions dont les noms sont demandés. */
    voters: VotePosition[] | null;
    /** Ce que la phrase demande et que la recherche ne couvre pas. */
    notices: string[];
    /** Les pages du site qui répondent à la demande. */
    destinations: Destination[];
    /** Les graphiques qui répondent à la phrase. */
    charts: ChartRequestDTO[];
    /** Le classement de députés demandé. */
    ranking: RankingRequest | null;
    /** Une phrase qui répond sans chercher : classement non calculable, ou page qui seule répond. */
    reply: string | null;
};

export const asTyped = (text: string): Interpretation => ({
    text,
    groups: [],
    deputy: null,
    wantsDeputies: false,
    roster: false,
    top: null,
    breakdowns: [],
    detections: [],
    first: [],
    voters: null,
    notices: [],
    destinations: [],
    charts: [],
    ranking: null,
    reply: null,
    criteria: [],
    ministries: [],
    ministryLabel: null,
});

/** « votes sur l'eau du RN » : un scrutin n'a pas de groupe, le mot « votes » ne doit pas tout vider. */
function canAnswer({ criteria, yields }: Detection, groups: GroupEntity[], deputy: DeputyEntity | null, authors: Authors) {
    if (!yields || !criteria.kind) return true;
    const asked = {
        type: null,
        answered: null,
        ministries: authors.ministries,
        groupCodes: groups.flatMap((group) => group.codes),
        actorUids: deputy ? [deputy.id] : authors.criteria.length > 0 ? [] : null,
        outcome: criteria.outcome ?? null,
        dossier: null,
        companion: null,
        vote: null,
        facets: [],
    };
    return kindsFor(criteria.kind, asked).length > 0;
}

const ASKS_VOTERS =
    /^(?:_ )*(?:qui|(?:quels?|quelles?) (?:sont (?:les )?)?(?:deputes?|deputees?|groupes?|elus?|elues?))(?: \S+){0,4}? (?:(?:a|ont|avait|avaient) vote(?: (pour|contre))?|(?:s est|se sont|s etaient?) (abstenue?s?))\b/;

function askedPositions(sentence: string): VotePosition[] | null {
    const match = ASKS_VOTERS.exec(sentence);
    if (!match || /\b(?:le|la|les) (?:plus|moins)\b/.test(sentence)) return null;
    const [, side, abstained] = match;
    if (abstained) return ["abstention"];
    return side === "pour" || side === "contre" ? [side] : ["contre", "pour", "abstention"];
}

function readRules(tokens: Token[], now: Date): Detection[] {
    return QUERY_RULES.flatMap(({ pattern, read }) => {
        const match = pattern.exec(sentenceOf(tokens));
        const detection = match && read(match, now);
        if (!match || !detection) return [];
        consumeMatch(tokens, match);
        return [detection];
    });
}

/** Le dernier mot avant `index`, articles passés. */
function wordBefore(tokens: Token[], index: number): string | undefined {
    let before = index - 1;
    while (before >= 0 && ARTICLES.has(tokens[before]?.norm ?? "")) before -= 1;
    return tokens[before]?.norm;
}

function accepts(alias: AliasEntity, tokens: Token[], start: number, alone: boolean): boolean {
    const before = wordBefore(tokens, start) ?? "";
    const cued = GROUP_CUES.has(before) || ACTION_CUES.has(before);
    const next = tokens[start + 1]?.norm ?? "";
    // « EPR » est aussi un réacteur : « un EPR », « l'EPR de Penly », ou le sigle seul.
    if (alias.text === "EPR") {
        if (cued) return true;
        if (alone || next === "de" || REACTOR_CUES.has(tokens[start - 1]?.norm ?? "")) return false;
    }
    // « la RN 7 » est une route.
    if (alias.text === "RN" && /^\d+$/.test(next)) return false;
    const exclusions = alias.unless.map(normalizeForSearch);
    if (tokens.some((token) => exclusions.includes(token.norm))) return false;
    switch (alias.match) {
        case "any":
            return true;
        case "uppercase":
            return cued || tokens[start]?.raw === alias.text;
        case "cue":
            return cued;
    }
}

/** « EPR » seul reste cherché : la fiche du groupe est proposée à côté. */
function homonymPages(tokens: Token[], groups: GroupEntity[]): Destination[] {
    const written = tokens.filter(({ norm }) => !FILLERS.has(norm));
    if (written.length !== 1 || written[0]?.norm !== "epr") return [];
    return entityPages(null, groups.filter((group) => group.aliases.some(({ text }) => text === "EPR")));
}

function findGroups(tokens: Token[], groups: GroupEntity[], quoted: boolean): GroupEntity[] {
    const alone = !quoted && tokens.filter(({ norm }) => !FILLERS.has(norm)).length === 1;
    // Les noms les plus longs d'abord : « gauche démocrate et républicaine » avant un mot seul.
    const aliases = groups
        .flatMap((group) => group.aliases.map((alias) => ({ group, alias, wanted: normalizedWords(alias.text) })))
        .sort((a, b) => b.wanted.length - a.wanted.length);

    const found = new Set<GroupEntity>();
    for (const { group, alias, wanted } of aliases) {
        for (const start of positions(tokens, wanted)) {
            if (accepts(alias, tokens, start, alone)) {
                consume(tokens, start, wanted.length);
                found.add(group);
            }
        }
    }
    return [...found];
}

/** Le nom de famille mal orthographié, derrière un prénom exact (« Marine Le Peine »). */
function findMisspelled(tokens: Token[], named: { deputy: DeputyEntity; first: string[]; last: string[] }[]) {
    const matches = named.flatMap(({ deputy, first, last }) => {
        const wanted = last.join(" ");
        if (first.length === 0 || wanted.length < 5) return [];
        return positions(tokens, first).flatMap((start) => {
            const written = tokens.slice(start + first.length, start + first.length + last.length);
            const typed = written.map((token) => token.norm).join(" ");
            const close = written.every((token) => !token.used) && editDistance(typed, wanted) <= 2;
            return written.length === last.length && close
                ? [{ deputy, start, length: first.length + last.length }]
                : [];
        });
    });
    // Deux députés aussi proches : on ne devine pas.
    const [match, other] = matches;
    if (!match || other) return null;
    consume(tokens, match.start, match.length);
    return match.deputy;
}

/** Un député nommé en entier ; ou par son seul nom, unique et annoncé (« le député Attal »). */
function findDeputy(tokens: Token[], deputies: DeputyEntity[]): DeputyEntity | null {
    const named = deputies.map((deputy) => ({
        deputy,
        first: normalizedWords(deputy.firstName),
        last: normalizedWords(deputy.lastName),
    }));

    for (const { deputy, first, last } of named) {
        for (const wanted of [
            [...first, ...last],
            [...last, ...first],
        ]) {
            const [start] = first.length > 0 ? positions(tokens, wanted) : [];
            if (start !== undefined) {
                consume(tokens, start, wanted.length);
                return deputy;
            }
        }
    }

    const misspelled = findMisspelled(tokens, named);
    if (misspelled) return misspelled;

    for (const { deputy, last } of named) {
        const [start] = positions(tokens, last);
        if (start === undefined) continue;
        const afterQuestionsDe =
            ["de", "d"].includes(tokens[start - 1]?.norm ?? "") &&
            (tokens[start - 2]?.norm ?? "").startsWith("question");
        const previous = tokens[start - 1]?.norm ?? "";
        const following = tokens[start + last.length + 1]?.norm ?? "";
        const cued =
            NAME_CUES.has(previous) ||
            afterQuestionsDe ||
            // « qu'a dit Attal », « amendements de Panot », « Panot a déposé ».
            ["dit", "declare"].includes(previous) ||
            (["de", "d"].includes(previous) && ACTION_CUES.has(tokens[start - 2]?.norm ?? "")) ||
            (tokens[start + last.length]?.norm === "a" && ["dit", "declare", "vote", "depose"].includes(following));
        const unique = named.filter((other) => other.last.join(" ") === last.join(" ")).length === 1;
        if (cued && unique) {
            consume(tokens, start, last.length);
            return deputy;
        }
    }
    return null;
}

/** Les pages qui répondent, et ce que la recherche ne couvre pas. */
function readTopics(tokens: Token[], sentence: string, hasEntity: boolean, understood: boolean, keeps: boolean) {
    const matched = TOPICS.flatMap((topic) => {
        const pattern = [topic.pattern, hasEntity ? topic.withEntity : undefined].find((p) => p?.test(sentence));
        return pattern ? [{ topic, pattern }] : [];
    });
    if (understood && !keeps) matched.forEach(({ pattern }) => take(tokens, pattern));
    return {
        destinations: matched.flatMap(({ topic }) => topic.destinations),
        notices: understood ? matched.flatMap(({ topic }) => topic.uncovered ?? []) : [],
    };
}

/** La fiche de la personne ou du groupe demandé passe avant les pages générales. */
function entityPages(deputy: DeputyEntity | null, groups: GroupEntity[]): Destination[] {
    return [
        ...(deputy
            ? [{ label: `Fiche de ${deputy.firstName} ${deputy.lastName}`, href: `/deputes/${deputy.id}` }]
            : []),
        ...groups.map((group) => ({ label: `Fiche du groupe ${group.label}`, href: `/groupes/${group.currentCode}` })),
    ];
}

/** La phrase n'est qu'un nom de famille : les fiches de ceux qui le portent. */
function namesakePages(tokens: Token[], deputies: DeputyEntity[]): Destination[] {
    const written = tokens.map(({ norm }) => norm).join(" ");
    const namesakes = deputies.filter((deputy) => normalizedWords(deputy.lastName).join(" ") === written);
    return namesakes.length > MAX_NAMESAKES ? [] : namesakes.flatMap((deputy) => entityPages(deputy, []));
}

const unique = <T>(values: T[], key: (value: T) => string): T[] => [
    ...new Map(values.map((value) => [key(value), value])).values(),
];

export function interpretQueryUseCase(query: string, lexicon: LexiconEntity, now: Date = new Date()): Interpretation {
    // Entre guillemets, le visiteur veut ces mots-là : ils ne sont pas interprétés.
    const quoted = query.match(/"[^"]*"/g) ?? [];
    const tokens = toTokens(query.replace(/"[^"]*"/g, " "));
    const sentence = sentenceOf(tokens);

    const startsWithDeputies =
        /^(qui\b|(quels?|quelles?) (sont (les )?)?(femmes|hommes|deputes?|deputees?|elus?|elues?)\b|(les )?(femmes |jeunes )?(deputes|deputees|elus|elues)\b)/.test(
            sentence,
        );
    const opens = QUESTION_STARTS.has(tokens[0]?.norm ?? "") || REQUEST_START_PATTERN.test(sentence);

    const page = quoted.length === 0 ? PAGE_ANSWERS.find(({ pattern }) => pattern.test(sentence)) : undefined;
    if (page) return { ...asTyped(""), destinations: page.destinations, reply: page.answer };

    // La demande en tête de phrase d'abord : « montre-moi » n'est pas un sujet.
    const requests = take(tokens, REQUEST_PATTERN) !== null;
    const read = readRules(tokens, now);
    // Avant « combien » : « évolution du nombre de questions » est une répartition.
    const yearly = take(tokens, YEARS_PATTERN) !== null;
    const counts = take(tokens, COUNT_PATTERN) !== null;
    const deputy = findDeputy(tokens, lexicon.deputies);
    const groups = findGroups(tokens, lexicon.groups, quoted.length > 0);
    const authors = detectAuthorsUseCase(tokens, lexicon, now);
    const detections = read.filter((detection) => canAnswer(detection, groups, deputy, authors));
    const first = suggestedKinds(sentence);
    // Un député ou ses qualités désignés : la question n'est plus « qui ».
    const voters =
        deputy === null && authors.criteria.length === 0 && quoted.length === 0 ? askedPositions(sentence) : null;
    if (voters) take(tokens, /\babstenue?s?\b/);
    // « liste des députés LFI » : rien d'autre que des personnes, un groupe ou leurs qualités.
    const asksRoster =
        deputy === null &&
        quoted.length === 0 &&
        read.length === 0 &&
        authors.ministries.length === 0 &&
        ASKS_PEOPLE.test(sentence) &&
        // « les plus jeunes » classe, ce n'est pas une liste ; « les membres du groupe » a son tableau.
        !/\b(les?|la) (plus|moins)\b/.test(sentence) &&
        tokens.every(({ used, norm }) => used || ROSTER_WORDS.has(norm));
    const understood =
        asksRoster ||
        opens ||
        requests ||
        counts ||
        read.length > 0 ||
        deputy !== null ||
        groups.length > 0 ||
        authors.criteria.length > 0 ||
        authors.ministries.length > 0;

    const hasEntity = deputy !== null || groups.length > 0;
    // « motions de censure », « commission d'enquête » : ces mots restent cherchés.
    const topics = readTopics(tokens, sentence, hasEntity, understood, KEPT_SUBJECT.test(sentence));
    const pages = topics.destinations.length > 0 ? entityPages(deputy, groups) : [];

    // « quel groupe… » ou « le député le plus… » sans nom : un bloc des chiffres clés répond.
    const named = deputy !== null || groups.length > 0 || quoted.length > 0;
    const groupRanking = named ? null : detectGroupRankingUseCase(sentence, tokens);
    const compared = groupRanking ?? (named ? null : detectDeputyRankingUseCase(sentence, tokens));

    // Le catalogue des graphiques lit la phrase entière, moins le nom de la personne ou du groupe.
    const [onlyGroup] = groups;
    const target: ChartTarget | null = deputy
        ? { scope: "deputy", id: deputy.id, name: `${deputy.firstName} ${deputy.lastName}` }
        : onlyGroup && groups.length === 1
          ? { scope: "group", id: onlyGroup.currentCode, name: onlyGroup.label }
          : null;
    const nameWords = new Set(
        toTokens(
            [deputy?.firstName, deputy?.lastName, ...groups.flatMap((g) => [g.label, ...g.codes])]
                .filter(Boolean)
                .join(" "),
        ).map(({ norm }) => norm),
    );
    const chartWords = toTokens(query)
        .map(({ norm }) => norm)
        .filter((word) => !nameWords.has(word));
    const titled = quoted.length > 0 ? [] : findChartUseCase(chartWords, target, true);
    // Le titre exact d'un tableau l'emporte sur la liste.
    const roster = asksRoster && titled.length === 0;

    const unranked = deputy || compared || titled.length > 0 || quoted.length > 0 ? null : detectUnrankedUseCase(sentence);
    if (unranked) {
        return {
            ...asTyped(""),
            groups,
            detections,
            destinations: unranked.destinations,
            reply: unranked.answer,
        };
    }

    if (!understood && !compared && titled.length === 0) {
        const themed = detectChartsUseCase(sentence, tokens, null, []);
        const found = themed.some((chart) => chart.sections.length > 0)
            ? []
            : findChartUseCase(chartWords, null, false);
        if (found.length > 0) return { ...asTyped(query), text: "", charts: found };
        return {
            ...asTyped(query),
            first,
            destinations: unique(
                [...namesakePages(tokens, lexicon.deputies), ...homonymPages(tokens, lexicon.groups), ...topics.destinations],
                (d) => d.href,
            ),
            charts: themed,
        };
    }

    const breakdowns: Breakdown[] = [];
    if (yearly) breakdowns.push("years");
    if (take(tokens, BY_MINISTRY_PATTERN)) breakdowns.push("ministries");
    if (take(tokens, BY_GROUP_PATTERN) || groups.length > 1) breakdowns.push("groups");

    const asksWho = /\b(qui|deputes?|deputees?|elus?|elues?)\b/.test(sentence);
    const superlative = asksWho ? take(tokens, RANKING_PATTERN) : null;
    const top = superlative ? Number(superlative.slice(1).find(Boolean)) || null : null;
    const least = take(tokens, LEAST_PATTERN) !== null;
    const average = take(tokens, AVERAGE_PATTERN) !== null;

    // Un contenu nommé répond : « commission d'enquête » n'a pas à dire que les commissions manquent.
    const uncovered = detections.some(({ yields }) => yields) ? [] : topics.notices;
    const notices = [...uncovered, ...(least ? ["le classement des moins actifs"] : [])];
    // « groupe RN », « Gabriel Attal » : rien d'autre qu'un nom, sa fiche répond.
    const bare = tokens.every(({ used, norm }) => used || FILLERS.has(norm));
    const destinations = [
        ...(bare ? entityPages(deputy, groups) : pages),
        ...topics.destinations,
        ...(least ? [{ label: "Le classement, du bas", href: "/classement?ordre=moins-bons" }] : []),
        ...(average ? [{ label: "Les statistiques", href: "/statistics" }] : []),
    ];

    const wantsDeputies = !compared && (startsWithDeputies || superlative !== null);
    // Une personne nommée a son graphique ; sinon « le plus absent » se classe.
    const ranking =
        deputy || compared || titled.length > 0 || quoted.length > 0 ? null : detectRankingUseCase(sentence);
    // « Quels députés… » demande des noms, pas un graphique.
    const comparison: ChartRequestDTO[] = compared?.chart
        ? [
              {
                  scope: "assembly",
                  id: compared.chart.theme,
                  name: groupRanking ? "Les groupes" : "Les députés",
                  sections: [compared.chart.section],
              },
          ]
        : [];
    const detected = compared || quoted.length > 0 ? [] : detectChartsUseCase(sentence, tokens, deputy, groups);
    // « qui co-signe avec qui » : seule une section précise répond à qui demande des noms.
    const ruled = compared
        ? comparison
        : detected.filter((chart) => !wantsDeputies || (chart.scope === "assembly" && chart.sections.length > 0));
    // Le titre exact l'emporte ; sinon le catalogue complète quand aucune règle n'est précise.
    const precise =
        compared !== null || ranking !== null || ruled.some((c) => c.scope !== "assembly" || c.sections.length > 0);
    const covering = precise || wantsDeputies || quoted.length > 0 ? [] : findChartUseCase(chartWords, target, false);
    const charts = roster ? [] : titled.length > 0 ? titled : covering.length > 0 ? covering : ruled;
    // Le graphique d'une personne ou d'un groupe répond à toute la phrase : rien d'autre à chercher.
    // Une fiche, ou une section précise des chiffres clés, répond à toute la phrase.
    const answered =
        compared !== null ||
        ranking !== null ||
        charts.some((chart) => chart.scope !== "assembly" || chart.sections.length > 0);
    const rest = tokens.filter((token) => !token.used && !FILLERS.has(token.norm)).map((token) => token.raw);
    return {
        ...authors,
        // Le bloc couvre toute l'Assemblée : « jeune » n'est pas un filtre sur les auteurs.
        ...(compared && { criteria: [] }),
        charts,
        ranking,
        reply: null,
        text: answered ? "" : [...rest, ...quoted].join(" "),
        groups,
        deputy,
        wantsDeputies,
        roster,
        top,
        breakdowns: answered ? [] : breakdowns,
        detections,
        first,
        voters,
        notices: compared?.uncovered ? [compared.uncovered] : answered ? [] : unique(notices, (notice) => notice),
        destinations: unique(destinations, (destination) => destination.href),
    };
}
