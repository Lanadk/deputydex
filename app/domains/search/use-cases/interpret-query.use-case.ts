import { normalizeForSearch } from "@/app/_shared/utils/string";
import type {
    AliasEntity,
    DeputyEntity,
    GroupEntity,
    LexiconEntity,
} from "@/app/domains/search/entities/lexicon.entity";
import {
    consume,
    consumeMatch,
    normalizedWords,
    positions,
    sentenceOf,
    take,
    Token,
    toTokens,
} from "@/app/domains/search/mappers/query-tokens.mapper";
import {
    Detection,
    QUERY_RULES,
    REQUEST_PATTERN,
    REQUEST_START_PATTERN,
} from "@/app/domains/search/references/query-dictionary";
import {
    AVERAGE_PATTERN,
    BY_GROUP_PATTERN,
    BY_MINISTRY_PATTERN,
    COUNT_PATTERN,
    Destination,
    LEAST_PATTERN,
    RANKING_PATTERN,
    TOPICS,
    YEARS_PATTERN,
} from "@/app/domains/search/references/query-topics";
import { ARTICLES, FILLERS, GROUP_CUES, NAME_CUES, QUESTION_STARTS } from "@/app/domains/search/references/query-words";
import { Authors, detectAuthorsUseCase } from "@/app/domains/search/use-cases/detect-authors.use-case";

/*
 * Comprendre une phrase sans IA : des noms connus (groupes, députés) et des
 * tournures (`references/query-*.ts`). Le principe est la prudence : au moindre
 * doute, les mots restent cherchés dans les textes, et ce qui a été déduit est
 * dit au visiteur.
 */

export type Breakdown = "years" | "groups" | "ministries";

export type Interpretation = Authors & {
    /** Les mots qui restent à chercher. */
    text: string;
    groups: GroupEntity[];
    deputy: DeputyEntity | null;
    /** La phrase demande qui : « quels députés… ». */
    wantsDeputies: boolean;
    /** « top 15 » ; `null` : le nombre habituel. */
    top: number | null;
    /** Répartitions demandées : par année, par groupe, par ministère. */
    breakdowns: Breakdown[];
    /** Dates, type de question, réponse… lus dans la phrase. */
    detections: Detection[];
    /** Ce que la phrase demande et que la recherche ne couvre pas. */
    notices: string[];
    /** Les pages du site qui répondent à la demande. */
    destinations: Destination[];
};

export const asTyped = (text: string): Interpretation => ({
    text,
    groups: [],
    deputy: null,
    wantsDeputies: false,
    top: null,
    breakdowns: [],
    detections: [],
    notices: [],
    destinations: [],
    criteria: [],
    ministries: [],
    ministryLabel: null,
});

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

function accepts(alias: AliasEntity, tokens: Token[], start: number): boolean {
    const exclusions = alias.unless.map(normalizeForSearch);
    if (tokens.some((token) => exclusions.includes(token.norm))) return false;
    const cued = GROUP_CUES.has(wordBefore(tokens, start) ?? "");
    switch (alias.match) {
        case "any":
            return true;
        case "uppercase":
            return cued || tokens[start]?.raw === alias.text;
        case "cue":
            return cued;
    }
}

function findGroups(tokens: Token[], groups: GroupEntity[]): GroupEntity[] {
    // Les noms les plus longs d'abord : « gauche démocrate et républicaine » avant un mot seul.
    const aliases = groups
        .flatMap((group) => group.aliases.map((alias) => ({ group, alias, wanted: normalizedWords(alias.text) })))
        .sort((a, b) => b.wanted.length - a.wanted.length);

    const found = new Set<GroupEntity>();
    for (const { group, alias, wanted } of aliases) {
        for (const start of positions(tokens, wanted)) {
            if (accepts(alias, tokens, start)) {
                consume(tokens, start, wanted.length);
                found.add(group);
            }
        }
    }
    return [...found];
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

    for (const { deputy, last } of named) {
        const [start] = positions(tokens, last);
        if (start === undefined) continue;
        const afterQuestionsDe =
            ["de", "d"].includes(tokens[start - 1]?.norm ?? "") &&
            (tokens[start - 2]?.norm ?? "").startsWith("question");
        const cued = NAME_CUES.has(tokens[start - 1]?.norm ?? "") || afterQuestionsDe;
        const unique = named.filter((other) => other.last.join(" ") === last.join(" ")).length === 1;
        if (cued && unique) {
            consume(tokens, start, last.length);
            return deputy;
        }
    }
    return null;
}

/** Les pages qui répondent, et ce que la recherche ne couvre pas. */
function readTopics(tokens: Token[], sentence: string, hasEntity: boolean, understood: boolean) {
    const matched = TOPICS.flatMap((topic) => {
        const pattern = [topic.pattern, hasEntity ? topic.withEntity : undefined].find((p) => p?.test(sentence));
        return pattern ? [{ topic, pattern }] : [];
    });
    if (understood) matched.forEach(({ pattern }) => take(tokens, pattern));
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

    // La demande en tête de phrase d'abord : « montre-moi » n'est pas un sujet.
    const requests = take(tokens, REQUEST_PATTERN) !== null;
    const detections = readRules(tokens, now);
    // Avant « combien » : « évolution du nombre de questions » est une répartition.
    const yearly = take(tokens, YEARS_PATTERN) !== null;
    const counts = take(tokens, COUNT_PATTERN) !== null;
    const deputy = findDeputy(tokens, lexicon.deputies);
    const groups = findGroups(tokens, lexicon.groups);
    const authors = detectAuthorsUseCase(tokens, lexicon, now);
    const understood =
        opens ||
        requests ||
        counts ||
        detections.length > 0 ||
        deputy !== null ||
        groups.length > 0 ||
        authors.criteria.length > 0 ||
        authors.ministries.length > 0;

    const hasEntity = deputy !== null || groups.length > 0;
    const topics = readTopics(tokens, sentence, hasEntity, understood);
    const pages = topics.destinations.length > 0 ? entityPages(deputy, groups) : [];

    if (!understood) {
        return { ...asTyped(query), destinations: unique(topics.destinations, (d) => d.href) };
    }

    const breakdowns: Breakdown[] = [];
    if (yearly) breakdowns.push("years");
    if (take(tokens, BY_MINISTRY_PATTERN)) breakdowns.push("ministries");
    if (take(tokens, BY_GROUP_PATTERN) || groups.length > 1) breakdowns.push("groups");

    const asksWho = /\b(qui|deputes?|deputees?|elus?|elues?)\b/.test(sentence);
    const ranking = asksWho ? take(tokens, RANKING_PATTERN) : null;
    const top = ranking ? Number(ranking.slice(1).find(Boolean)) || null : null;
    const least = take(tokens, LEAST_PATTERN) !== null;
    const average = take(tokens, AVERAGE_PATTERN) !== null;

    const notices = [...topics.notices, ...(least ? ["le classement des moins actifs"] : [])];
    const destinations = [
        ...pages,
        ...topics.destinations,
        ...(least ? [{ label: "Le classement, du bas", href: "/classement?ordre=moins-bons" }] : []),
        ...(average ? [{ label: "Les statistiques", href: "/statistics" }] : []),
    ];

    const rest = tokens.filter((token) => !token.used && !FILLERS.has(token.norm)).map((token) => token.raw);
    return {
        ...authors,
        text: [...rest, ...quoted].join(" "),
        groups,
        deputy,
        wantsDeputies: startsWithDeputies || ranking !== null,
        top,
        breakdowns,
        detections,
        notices: unique(notices, (notice) => notice),
        destinations: unique(destinations, (destination) => destination.href),
    };
}
