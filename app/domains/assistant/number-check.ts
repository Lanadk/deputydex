/** « 1 234,5 », « 58.46 », « 2023 » ; pas « A69 » ni les chiffres d'un identifiant. */
const NUMBER = /(?<![\p{L}\d])(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?!\d)|\d+)(?:[.,]\d+)?/gu;
/** « 17e législature » : un rang, pas une mesure. */
const ORDINAL = /^(?:er|re|ère|e|ème|nd|nde)(?!\p{L})/u;
const PERCENT = /^\**[ \u00a0\u202f]?%/u;
const MINUS = /^[ \u00a0\u202f]?%?[ \u00a0\u202f](?:moins|[-−–])[ \u00a0\u202f]\**\d/u;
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

interface WrittenNumber {
    written: string;
    value: number;
    /** La moitié de la dernière décimale écrite : un arrondi est accepté. */
    margin: number;
    isPercent: boolean;
    /** « 100 moins 55,9 » : le 100 est celui du calcul. */
    isMinuend: boolean;
}

function numbersWritten(paragraph: string): WrittenNumber[] {
    return [...paragraph.matchAll(NUMBER)].flatMap((match) => {
        const [written] = match;
        const after = paragraph.slice(match.index + written.length);
        if (ORDINAL.test(after)) return [];
        const decimals = /[.,](\d+)$/.exec(written)?.[1]?.length ?? 0;
        return [{ written, value: toNumber(written), margin: 0.5 * 10 ** -decimals + 1e-9, isPercent: PERCENT.test(after), isMinuend: MINUS.test(after) }];
    });
}

/** Reste à 100 %, somme, différence ou part de chiffres que le paragraphe donne : le lecteur peut refaire le calcul. */
function isSimpleCalculation(target: WrittenNumber, given: WrittenNumber[]): boolean {
    const equals = (result: number) => Math.abs(result - target.value) <= target.margin;
    if (target.value === 100 && target.isMinuend) return given.length > 0;
    if (target.isPercent && given.some(({ value, isPercent }) => isPercent && equals(100 - value))) return true;
    return given.some((a, i) =>
        given.some((b, j) => {
            if (i === j) return false;
            const isShare = target.isPercent && !a.isPercent && !b.isPercent && a.value <= b.value && b.value > 0;
            return (a.isPercent === b.isPercent && (equals(a.value + b.value) || equals(a.value - b.value))) || (isShare && equals((100 * a.value) / b.value));
        }),
    );
}

/**
 * Les nombres d'une réponse absents des données lues, tels qu'écrits. Sont acceptés un arrondi de la
 * donnée, et un calcul simple sur des données écrites dans le même paragraphe.
 */
export function unverifiedNumbers(answer: string, known: number[]): string[] {
    const missing = answer.replace(NOT_PROSE, " ").split("\n").flatMap((paragraph) => {
        const numbers = numbersWritten(paragraph);
        const given = numbers.filter(({ value, margin }) => known.some((candidate) => Math.abs(candidate - value) <= margin));
        return numbers
            .filter((number) => !given.includes(number))
            .filter(({ written, value }) => !(/^\d+$/.test(written) && value <= COUNTED_BY_HAND))
            .filter((number) => !isSimpleCalculation(number, given))
            .map(({ written }) => written);
    });
    return [...new Set(missing)];
}
