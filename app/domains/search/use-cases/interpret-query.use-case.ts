import { normalizeForSearch } from "@/app/_shared/utils/string";
import type { SearchNotice } from "@/app/domains/search/dto/search-result.dto";
import type { AliasEntity, DeputyEntity, GroupEntity, LexiconEntity } from "@/app/domains/search/entities/lexicon.entity";

/*
 * Comprendre une phrase sans IA : des noms connus (groupes, députés) et quelques
 * tournures. Le principe est la prudence : au moindre doute, les mots restent
 * cherchés dans les textes, et ce qui a été déduit est dit au visiteur.
 */

export type Interpretation = {
    /** Les mots qui restent à chercher. */
    text: string;
    groups: GroupEntity[];
    deputy: DeputyEntity | null;
    /** La phrase demande qui : « quels députés… ». */
    wantsDeputies: boolean;
    notices: SearchNotice[];
};

type Token = { raw: string; norm: string; used: boolean };

const words = (value: string) => Array.from(value.matchAll(/[\p{L}\p{N}]+/gu), ([raw]) => raw);
const normalizedWords = (value: string) => words(value).map(normalizeForSearch);

const ARTICLES = new Set(["de", "du", "des", "le", "la", "les", "l", "d"]);
const GROUP_CUES = new Set(["groupe", "depute", "deputes", "deputee", "deputees", "elu", "elus"]);
const NAME_CUES = new Set(["depute", "deputee", "m", "mme", "monsieur", "madame", "par"]);
const QUESTION_STARTS = new Set(["quel", "quels", "quelle", "quelles", "qui", "que", "qu", "est"]);
/** Les mots de la tournure, qui ne sont pas le sujet cherché. */
const FILLERS = new Set([
    ...ARTICLES,
    ...GROUP_CUES,
    ...NAME_CUES,
    ...QUESTION_STARTS,
    ..."quoi ce sont a ont avait avaient il ils elle elles t on".split(" "),
    ..."question questions pose posee posees poses parle parlent interroge interroges".split(" "),
    ..."travaille travaillent vote votes voter votent sur au aux sujet propos concernant en dans avec et".split(" "),
]);

/** Le dernier mot avant `index`, articles passés. */
function wordBefore(tokens: Token[], index: number): string | undefined {
    let before = index - 1;
    while (before >= 0 && ARTICLES.has(tokens[before]?.norm ?? "")) before -= 1;
    return tokens[before]?.norm;
}

/** Positions où la suite de mots `wanted` apparaît, sur des mots pas encore attribués. */
function positions(tokens: Token[], wanted: string[]): number[] {
    if (wanted.length === 0) return [];
    return tokens.flatMap((_, start) =>
        wanted.every((word, offset) => {
            const token = tokens[start + offset];
            return token !== undefined && !token.used && token.norm === word;
        })
            ? [start]
            : []
    );
}

const consume = (tokens: Token[], start: number, length: number) =>
    tokens.slice(start, start + length).forEach((token) => (token.used = true));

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
        for (const wanted of [[...first, ...last], [...last, ...first]]) {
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
            tokens[start - 1]?.norm === "de" && (tokens[start - 2]?.norm ?? "").startsWith("question");
        const cued = NAME_CUES.has(tokens[start - 1]?.norm ?? "") || afterQuestionsDe;
        const unique = named.filter((other) => other.last.join(" ") === last.join(" ")).length === 1;
        if (cued && unique) {
            consume(tokens, start, last.length);
            return deputy;
        }
    }
    return null;
}

export function interpretQueryUseCase(query: string, lexicon: LexiconEntity): Interpretation {
    // Entre guillemets, le visiteur veut ces mots-là : ils ne sont pas interprétés.
    const quoted = query.match(/"[^"]*"/g) ?? [];
    const tokens: Token[] = words(query.replace(/"[^"]*"/g, " ")).map((raw) => ({
        raw,
        norm: normalizeForSearch(raw),
        used: false,
    }));

    const sentence = tokens.map((token) => token.norm).join(" ");
    const wantsDeputies = /^(qui\b|(quels?|quelles?) (sont (les )?)?(deputes?|deputees?|elus?)\b)/.test(sentence);
    const isQuestion = QUESTION_STARTS.has(tokens[0]?.norm ?? "");

    const deputy = findDeputy(tokens, lexicon.deputies);
    const groups = findGroups(tokens, lexicon.groups);
    const understood = isQuestion || deputy !== null || groups.length > 0;

    if (!understood) return { text: query, groups: [], deputy: null, wantsDeputies: false, notices: [] };

    const notices: SearchNotice[] = [];
    if (/\b(a|ont|avait|avaient|qui) vote|\bscrutins?\b/.test(sentence)) notices.push("votes");
    if (/\bamendements?\b/.test(sentence)) notices.push("amendments");

    const rest = tokens.filter((token) => !token.used && !FILLERS.has(token.norm)).map((token) => token.raw);
    return { text: [...rest, ...quoted].join(" "), groups, deputy, wantsDeputies, notices };
}
