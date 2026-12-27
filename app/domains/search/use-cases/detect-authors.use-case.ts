import { normalizeForSearch } from "@/app/_shared/utils/string";
import type { DeputyEntity, LexiconEntity } from "@/app/domains/search/entities/lexicon.entity";
import {
    consume,
    normalizedWords,
    positions,
    sentenceOf,
    take,
    Token,
} from "@/app/domains/search/mappers/query-tokens.mapper";
import {
    AGE_PATTERNS,
    AgeRange,
    GENDERS,
    MINISTRY_NICKNAMES,
    PEOPLE,
    PLACE_ALIASES,
    PORTFOLIOS,
    PROFESSIONS,
    REGIONS,
} from "@/app/domains/search/references/query-authors";
import { ARTICLES, DEPUTY_WORDS } from "@/app/domains/search/references/query-words";

/** Un critère sur les auteurs ; tous les critères doivent être remplis. */
export type AuthorCriterion = { label: string; accepts: (deputy: DeputyEntity) => boolean };

export type Authors = {
    criteria: AuthorCriterion[];
    /** Intitulés des ministères visés ; vide : tous. */
    ministries: string[];
    ministryLabel: string | null;
};

const BEFORE_PLACE = new Set([...ARTICLES, "en", "dans", "departement", "region", "circonscription", "l"]);

export function ageOf(birthDate: string, now: Date): number {
    const born = new Date(`${birthDate}T00:00:00Z`);
    const beforeBirthday =
        now.getUTCMonth() < born.getUTCMonth() ||
        (now.getUTCMonth() === born.getUTCMonth() && now.getUTCDate() < born.getUTCDate());
    return now.getUTCFullYear() - born.getUTCFullYear() - (beforeBirthday ? 1 : 0);
}

/**
 * Âge, sexe et profession lisent la même phrase, et les mots ne sont retirés
 * qu'ensuite : « femmes députées agricultrices » partage « députées ».
 */
function reader(tokens: Token[]) {
    const sentence = sentenceOf(tokens);
    const matches: RegExpExecArray[] = [];
    return {
        find(pattern: RegExp): RegExpExecArray | null {
            const match = pattern.exec(sentence);
            if (match) matches.push(match);
            return match;
        },
        consumeAll() {
            for (const match of matches) {
                const wordsBefore = sentence.slice(0, match.index).split(" ").length - 1;
                consume(tokens, wordsBefore, match[0].split(" ").length);
            }
        },
    };
}

type Find = ReturnType<typeof reader>["find"];

function genders(find: Find): AuthorCriterion[] {
    return GENDERS.flatMap(({ gender, label, pattern }) =>
        find(pattern) ? [{ label, accepts: (deputy: DeputyEntity) => deputy.gender === gender }] : [],
    );
}

function ages(find: Find, now: Date): AuthorCriterion[] {
    for (const { pattern, read } of AGE_PATTERNS) {
        const match = find(pattern);
        if (!match) continue;
        const { min, max, label }: AgeRange = read(match);
        return [
            {
                label,
                accepts: (deputy) => {
                    if (!deputy.birthDate) return false;
                    const age = ageOf(deputy.birthDate, now);
                    return age >= min && age <= max;
                },
            },
        ];
    }
    return [];
}

function professions(find: Find): AuthorCriterion[] {
    const found = PROFESSIONS.filter(({ words }) =>
        find(
            new RegExp(
                `\\b(?:${PEOPLE} (?:qui sont )?(?:ancien(?:ne)?s? )?(?:${words})|(?:${words}) (?:deputes?|deputees?|elus?|elues?))\\b`,
            ),
        ),
    );
    if (found.length === 0) return [];
    return [
        {
            label: found.map(({ label }) => label).join(", "),
            accepts: (deputy) => {
                const jobs = normalizeForSearch(deputy.jobs.join(" ")).replace(/[^a-z0-9]+/g, " ");
                return found.some((profession) => profession.jobs.test(jobs));
            },
        },
    ];
}

/** Un lieu ne désigne des auteurs qu'après « député », « élu » ou « département ». */
function announced(tokens: Token[], start: number): boolean {
    let before = start - 1;
    while (before >= 0) {
        const token = tokens[before];
        if (!token) return false;
        if (DEPUTY_WORDS.has(token.norm) || token.norm === "departement" || token.norm === "circonscription")
            return true;
        // On passe les prépositions et les mots déjà compris (« députés socialistes du Nord »).
        if (!token.used && !BEFORE_PLACE.has(token.norm)) return false;
        before -= 1;
    }
    return false;
}

function places(tokens: Token[], lexicon: LexiconEntity): AuthorCriterion[] {
    const departments = [...new Set(lexicon.deputies.flatMap((deputy) => deputy.departments))];
    const names = [
        ...departments.map((name) => ({ name, label: name, departments: [name] })),
        ...Object.entries(REGIONS).map(([name, list]) => ({ name, label: name, departments: list })),
        ...Object.entries(PLACE_ALIASES).map(([name, target]) => ({
            name,
            label: target,
            departments: REGIONS[target] ?? [target],
        })),
    ]
        .map((place) => ({ ...place, wanted: normalizedWords(place.name) }))
        // Les plus longs d'abord : « Seine-Saint-Denis » avant « Seine ».
        .sort((a, b) => b.wanted.length - a.wanted.length);

    const found = new Map<string, string[]>();
    for (const place of names) {
        for (const start of positions(tokens, place.wanted)) {
            if (!announced(tokens, start)) continue;
            consume(tokens, start, place.wanted.length);
            // « du département de la Somme » : « département » fait partie du nom.
            tokens.slice(0, start).forEach((token) => {
                if (token.norm === "departement" || token.norm === "circonscription") token.used = true;
            });
            found.set(place.label, place.departments);
        }
    }
    if (found.size === 0) return [];
    const wanted = new Set([...found.values()].flat());
    return [
        {
            label: [...found.keys()].join(", "),
            accepts: (deputy) => deputy.departments.some((department) => wanted.has(department)),
        },
    ];
}

/** Le mot tel que l'écrivent les intitulés, avec ses accents. */
const written = (target: string, names: string[]): string =>
    names
        .flatMap((name) => name.split(/[\s,]+/))
        .find((word) => normalizeForSearch(word).startsWith(target))
        ?.toLowerCase() ?? target;

function ministries(tokens: Token[], lexicon: LexiconEntity): Pick<Authors, "ministries" | "ministryLabel"> {
    const targets = new Set<string>();
    for (const [nickname, match] of Object.entries(MINISTRY_NICKNAMES)) {
        if (take(tokens, new RegExp(`\\b(?:(?:a|au|a la) )?${nickname}\\b`))) targets.add(match);
    }
    for (const { words, match } of PORTFOLIOS) {
        const pattern = new RegExp(
            `\\b(?:(?:adressee?s? |posee?s? )?(?:au|a la|a l|aux|le|la) )?(?:ministre|ministere|secretaire d etat|portefeuille)(?: delegue| charge)?(?:e)? (?:de l |de la |du |des |de |d |a l |a la |aux |en charge de (?:la |l )?)?(?:${words})\\b`,
        );
        if (take(tokens, pattern)) targets.add(match);
    }
    if (targets.size === 0) return { ministries: [], ministryLabel: null };
    const wanted = [...targets];
    const names = lexicon.ministries.filter((name) => {
        const normalized = ` ${normalizeForSearch(name).replace(/[^a-z0-9]+/g, " ")} `;
        return wanted.some((target) => normalized.includes(target === "mer" ? " mer " : target));
    });
    // Aucun intitulé connu : mieux vaut ne pas filtrer que de ne rien montrer.
    return names.length === 0
        ? { ministries: [], ministryLabel: null }
        : { ministries: names, ministryLabel: `ministère : ${wanted.map((target) => written(target, names)).join(", ")}` };
}

/** La brique « Qui » : les mots reconnus sont retirés de la phrase. */
export function detectAuthorsUseCase(tokens: Token[], lexicon: LexiconEntity, now: Date): Authors {
    const found = ministries(tokens, lexicon);
    const { find, consumeAll } = reader(tokens);
    const personal = [...ages(find, now), ...genders(find), ...professions(find)];
    consumeAll();
    return { criteria: [...personal, ...places(tokens, lexicon)], ...found };
}
