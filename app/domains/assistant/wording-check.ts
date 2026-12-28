import { plain } from "@/app/domains/assistant/phrase-count";

/** Citations numérotées, marques et gras : ils ne font pas partie des mots. */
const NOT_WORDS = /\s?\[[\w.,; -]+\]|\{\{[^{}]*\}\}|\*\*/g;
const QUOTE = /«\s*([^«»]+?)\s*»|“([^“”]+)”/g;
/** Une coupe annoncée : chaque morceau doit alors être exact. */
const CUT = /\s*[[(]?(?:…|\.\.\.)[\])]?\s*/;
/** En dessous, les guillemets entourent souvent un terme, pas les propos de quelqu'un. */
const MIN_QUOTED_WORDS = 3;
/** « Ada Martin », « Marine Le Pen », « Charles de Courson ». */
const PERSON = /(?<![\p{L}-])(\p{Lu}[\p{L}-]+)((?:\s(?:de|du|des|la|le))*(?:\s(?:d['’])?\p{Lu}[\p{L}'’-]+)+)/gu;

const wordCount = (text: string) => plain(text).trim().split(" ").filter(Boolean).length;

/** Tous les textes d'un résultat d'outil, comparables ; un nom rangé en deux champs est aussi rendu en entier. */
export function textsIn(value: unknown): string[] {
    if (typeof value === "string") return [plain(value)];
    if (!value || typeof value !== "object") return [];
    const { firstName, lastName } = value as { firstName?: unknown; lastName?: unknown };
    const name = typeof firstName === "string" && typeof lastName === "string" ? [plain(`${firstName} ${lastName}`)] : [];
    // Les clés comptent : un sigle ou un nom sert parfois de clé.
    return [...name, ...Object.keys(value).map(plain), ...Object.values(value).flatMap(textsIn)];
}

/** Les passages entre guillemets qui ne sont pas, mot pour mot, dans les textes lus. */
export function unseenQuotes(answer: string, seen: string[]): string[] {
    const quotes = [...answer.replace(NOT_WORDS, "").matchAll(QUOTE)].map(([, french, english]) => french ?? english ?? "");
    const isSeen = (part: string) => !plain(part).trim() || seen.some((text) => text.includes(plain(part)));
    return [...new Set(quotes)].filter((quote) => wordCount(quote) >= MIN_QUOTED_WORDS && !quote.split(CUT).every(isSeen));
}

/**
 * Les personnes nommées qu'aucun texte lu ne nomme. Seul un prénom porté par un député ouvre un nom :
 * « Hinkley Point » n'est pas une personne.
 */
export function unseenNames(answer: string, seen: string[], firstNames: string[]): string[] {
    const known = new Set(firstNames.map(plain));
    const missing = [...answer.replace(NOT_WORDS, "").matchAll(PERSON)].flatMap(([whole, first = ""]) => {
        if (!known.has(plain(first))) return [];
        const words = whole.split(/\s/);
        // « Ada Martin Oui » : le nom peut s'arrêter avant la dernière majuscule.
        const isSeen = words.some((_, i) => i > 0 && /^(?:d['’])?\p{Lu}/u.test(words[i] ?? "") && seen.some((text) => text.includes(plain(words.slice(0, i + 1).join(" ")))));
        return isSeen ? [] : [whole];
    });
    return [...new Set(missing)];
}