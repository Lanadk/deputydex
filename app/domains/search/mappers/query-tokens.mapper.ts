/*
 * Une phrase découpée en mots. Chaque règle qui reconnaît des mots les
 * « consomme » : ils ne sont plus lus par les suivantes, ni cherchés.
 */
import { normalizeForSearch } from "@/app/_shared/utils/string";

export type Token = { raw: string; norm: string; used: boolean };

const words = (value: string) => Array.from(value.matchAll(/[\p{L}\p{N}]+/gu), ([raw]) => raw);
export const normalizedWords = (value: string) => words(value).map(normalizeForSearch);

export const toTokens = (value: string): Token[] =>
    words(value).map((raw) => ({ raw, norm: normalizeForSearch(raw), used: false }));

/** Nombre de lettres à changer pour passer d'un texte à l'autre. */
export function editDistance(from: string, to: string): number {
    let previous = Array.from({ length: to.length + 1 }, (_, column) => column);
    for (let row = 1; row <= from.length; row += 1) {
        const current = [row];
        for (let column = 1; column <= to.length; column += 1) {
            const substitution = (previous[column - 1] ?? 0) + (from[row - 1] === to[column - 1] ? 0 : 1);
            current.push(Math.min(substitution, (previous[column] ?? 0) + 1, (current[column - 1] ?? 0) + 1));
        }
        previous = current;
    }
    return previous[to.length] ?? 0;
}

/** Positions où la suite de mots `wanted` apparaît, sur des mots pas encore attribués. */
export function positions(tokens: Token[], wanted: string[]): number[] {
    if (wanted.length === 0) return [];
    return tokens.flatMap((_, start) =>
        wanted.every((word, offset) => {
            const token = tokens[start + offset];
            return token !== undefined && !token.used && token.norm === word;
        })
            ? [start]
            : [],
    );
}

export const consume = (tokens: Token[], start: number, length: number) =>
    tokens.slice(start, start + length).forEach((token) => (token.used = true));

/** La phrase vue par les expressions du dictionnaire : un mot déjà attribué n'y est plus lisible. */
export const sentenceOf = (tokens: Token[]) => tokens.map((token) => (token.used ? "_" : token.norm)).join(" ");

/** Attribue les mots couverts par une correspondance dans `sentenceOf(tokens)`. */
export function consumeMatch(tokens: Token[], match: RegExpExecArray) {
    const wordsBefore = sentenceOf(tokens).slice(0, match.index).split(" ").length - 1;
    const covered = match[0].trim();
    consume(tokens, wordsBefore, covered ? covered.split(" ").length : 0);
}

/** Lit une expression et attribue ses mots ; `null` si elle est absente. */
export function take(tokens: Token[], pattern: RegExp): RegExpExecArray | null {
    const match = pattern.exec(sentenceOf(tokens));
    if (match) consumeMatch(tokens, match);
    return match;
}
