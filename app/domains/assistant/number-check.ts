/** « 1 234,5 », « 58.46 », « 2023 » ; pas « A69 » ni les chiffres d'un identifiant. */
const NUMBER = /(?<![\p{L}\d])(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?!\d)|\d+)(?:[.,]\d+)?/gu;
/** « 17e législature » : un rang, pas une mesure. */
const ORDINAL = /^(?:er|re|ère|e|ème|nd|nde)(?!\p{L})/u;
/** Citations numérotées et marques de groupe. */
const NOT_PROSE = /\[\d+(?:, \d+)*\]|\{\{[^{}]*\}\}/g;
/** Jusque-là, un nombre compte souvent ce que la réponse énumère (« trois groupes », « 2 raisons »). */
const COUNTED_BY_HAND = 10;

const toNumber = (written: string) => Number(written.replace(/[ \u00a0\u202f]/g, "").replace(",", "."));

/** Tous les nombres d'un résultat d'outil, y compris dans ses textes. */
export function numbersIn(value: unknown): number[] {
    if (typeof value === "number") return [value];
    if (typeof value === "string") return [...value.matchAll(NUMBER)].map(([written]) => toNumber(written));
    return value && typeof value === "object" ? Object.values(value).flatMap(numbersIn) : [];
}

/** Les nombres d'une réponse absents des données lues, tels qu'écrits. Un arrondi de la donnée est accepté. */
export function unverifiedNumbers(answer: string, known: number[]): string[] {
    const prose = answer.replace(NOT_PROSE, " ");
    const missing = [...prose.matchAll(NUMBER)].flatMap((match) => {
        const [written] = match;
        const value = toNumber(written);
        const decimals = /[.,](\d+)$/.exec(written)?.[1]?.length ?? 0;
        if (ORDINAL.test(prose.slice(match.index + written.length))) return [];
        if (decimals === 0 && value <= COUNTED_BY_HAND) return [];
        const margin = 0.5 * 10 ** -decimals + 1e-9;
        return known.some((candidate) => Math.abs(candidate - value) <= margin) ? [] : [written];
    });
    return [...new Set(missing)];
}
