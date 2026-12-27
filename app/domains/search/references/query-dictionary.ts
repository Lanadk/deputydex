/*
 * Le dictionnaire des tournures : les « briques » qu'une phrase peut contenir,
 * et ce que chacune change à la recherche. Ajouter une façon de dire revient à
 * compléter une expression ci-dessous.
 *
 * Les expressions s'appliquent à la phrase en minuscules, sans accents ni
 * ponctuation (« l'année » y est écrit « l annee », « y a-t-il » « y a t il »).
 *
 * Les sujets et leurs synonymes sont dans `deputydex-search`
 * (`shared/dictionary.py`), appliqués par le moteur.
 */
import type { TypeQuestion } from "@/app/domains/questions/question-type";
import type { SearchKind, SearchOutcome } from "@/app/domains/search/filters/search.filters";

export type DetectedCriteria = Partial<{
    kind: SearchKind;
    outcome: SearchOutcome;
    type: TypeQuestion;
    legislature: number;
    answered: boolean;
    sort: "recent" | "oldest";
    since: number;
    until: number;
}>;

export type Detection = {
    criteria: DetectedCriteria;
    label: string;
    /** Abandonnée si le contenu nommé ne sait pas appliquer le reste de la demande. */
    yields?: boolean;
};

/** Renvoie `null` quand le texte reconnu n'a finalement pas de sens (année impossible). */
export type QueryRule = {
    pattern: RegExp;
    read: (match: RegExpExecArray, now: Date) => Detection | null;
};

/** Écrit une expression longue morceau par morceau ; l'un des morceaux suffit. */
const anyOf = (...parts: string[]) => new RegExp(`\\b(?:${parts.join("|")})\\b`);

// ─── Dates ──────────────────────────────────────────────────────────────────

const SECONDS_PER_DAY = 86_400;
/** Avant, aucune donnée : « en 1958 » reste un mot cherché. */
const FIRST_YEAR = 2012;
const MONTHS = "janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre".split(" ");
const MONTH_NAMES = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split(" ");
const MONTH = `(${MONTHS.join("|")})`;
const YEAR = "(20\\d\\d)";
const NUMBERS: Record<string, number> = {
    un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, douze: 12,
}; // prettier-ignore
const AMOUNT = `(\\d{1,2}|${Object.keys(NUMBERS).join("|")})`;
const UNIT_DAYS: Record<string, number> = {
    jour: 1,
    semaine: 7,
    mois: 30,
    an: 365,
    annee: 365,
};
/** Début de chaque législature connue, la plus récente d'abord. */
const LEGISLATURE_STARTS = [
    { number: 17, start: Date.UTC(2024, 6, 18) },
    { number: 16, start: Date.UTC(2022, 5, 22) },
    { number: 15, start: Date.UTC(2017, 5, 21) },
];
const ROMAN_LEGISLATURES: Record<string, number> = {
    xive: 14,
    xve: 15,
    xvie: 16,
    xviie: 17,
};

const utc = (year: number, month: number, day: number) => Date.UTC(year, month, day) / 1000;
/** Le jour 0 d'un mois est le dernier du précédent. */
const lastDayOf = (year: number, month: number) => utc(year, month + 1, 0);
const daysAgo = (now: Date, days: number) =>
    (Math.floor(now.getTime() / 1000 / SECONDS_PER_DAY) - days) * SECONDS_PER_DAY;
const possibleYear = (year: number, now: Date) => year >= FIRST_YEAR && year <= now.getUTCFullYear();

/** Un intervalle ; `month` absent : l'année entière. */
type Moment = { year: number; month?: number };
const startOf = ({ year, month }: Moment) => utc(year, month ?? 0, 1);
const endOf = ({ year, month }: Moment) => lastDayOf(year, month ?? 11);
const nameOf = ({ year, month }: Moment) => (month === undefined ? `${year}` : `${MONTH_NAMES[month]} ${year}`);

const moment = (year: string | undefined, month: string | undefined, now: Date): Moment | null => {
    const value = Number(year);
    if (!possibleYear(value, now)) return null;
    return month ? { year: value, month: MONTHS.indexOf(month) } : { year: value };
};

const during = (from: Moment, to: Moment, label: string): Detection => ({
    criteria: { since: startOf(from), until: endOf(to) },
    label,
});

/** Règle portant sur un moment : « [mot] (mars) 2025 ». */
const momentRule = (words: string, build: (when: Moment) => Detection): QueryRule => ({
    pattern: new RegExp(`\\b(?:${words}) (?:(?:le )?mois de )?(?:${MONTH} )?${YEAR}\\b`),
    read: (match, now) => {
        const when = moment(match[2], match[1], now);
        return when && build(when);
    },
});

const lastDays = (words: string, days: number, label: string): QueryRule => ({
    pattern: anyOf(words),
    read: (_, now) => ({ criteria: { since: daysAgo(now, days) }, label }),
});

const legislatureOf = (number: number): Detection => ({
    criteria: { legislature: number },
    label: `${number}e législature`,
});

const currentLegislature = (now: Date) =>
    LEGISLATURE_STARTS.find((legislature) => legislature.start <= now.getTime())?.number ?? 17;

const DATE_RULES: QueryRule[] = [
    // « entre mars et juin 2025 », « de janvier 2024 à mars 2025 », « entre 2023 et 2025 »
    {
        pattern: new RegExp(
            `\\b(?:entre|de|depuis) (?:${MONTH} )?(?:${YEAR} )?(?:et|a|jusqu a) (?:${MONTH} )?${YEAR}\\b`,
        ),
        read: (match, now) => {
            const [, fromMonth, fromYear, toMonth, toYear] = match;
            if (!fromMonth && !fromYear) return null;
            const from = moment(fromYear ?? toYear, fromMonth, now);
            const to = moment(toYear, toMonth, now);
            return from && to && during(from, to, `de ${nameOf(from)} à ${nameOf(to)}`);
        },
    },
    // Semestres et trimestres
    {
        pattern: new RegExp(`\\b(?:(?:au|le|en|du) )?(premier|1er|second|deuxieme|2e) semestre (?:de )?${YEAR}\\b`),
        read: (match, now) => {
            const year = Number(match[2]);
            if (!possibleYear(year, now)) return null;
            const first = match[1] === "premier" || match[1] === "1er";
            const [from, to] = first ? [0, 5] : [6, 11];
            return during(
                { year, month: from },
                { year, month: to },
                `au ${first ? "premier" : "second"} semestre ${year}`,
            );
        },
    },
    // « scrutins de 2025 » ; « loi de 2025 » reste un sujet.
    {
        pattern: new RegExp(`(?<=\\b(?:amendements|scrutins|votes|questions|debats|interventions) )de ${YEAR}\\b`),
        read: (match, now) => {
            const when = moment(match[1], undefined, now);
            return when && during(when, when, `en ${nameOf(when)}`);
        },
    },
    momentRule("depuis|a partir de|a compter de|des", (when) => ({
        criteria: { since: startOf(when) },
        label: `depuis ${nameOf(when)}`,
    })),
    momentRule("avant", (when) => ({
        criteria: { until: startOf(when) - SECONDS_PER_DAY },
        label: `avant ${nameOf(when)}`,
    })),
    momentRule("apres", (when) => ({
        criteria: { since: endOf(when) + SECONDS_PER_DAY },
        label: `après ${nameOf(when)}`,
    })),
    momentRule("jusqu en|jusqu a|jusqu au|jusque", (when) => ({
        criteria: { until: endOf(when) },
        label: `jusqu'à ${nameOf(when)}`,
    })),
    momentRule("en|de l annee|pendant l annee|pendant|durant|au cours de|courant|sur l annee|annee", (when) =>
        during(when, when, `en ${nameOf(when)}`),
    ),
    // « depuis 3 mois », « ces deux dernières années », « les 30 derniers jours »
    {
        pattern: new RegExp(
            `\\b(?:depuis|ces|les|sur|des) (?:les |ces )?${AMOUNT} (?:derniers? |dernieres? )?(jour|semaine|mois|an|annee)s?\\b`,
        ),
        read: (match, now) => {
            const [, amount = "", unit = ""] = match;
            const count = NUMBERS[amount] ?? Number(amount);
            const shown = unit === "annee" ? "an" : unit;
            const plural = count > 1 && shown !== "mois" ? "s" : "";
            return count > 0
                ? {
                      criteria: { since: daysAgo(now, count * (UNIT_DAYS[unit] ?? 0)) },
                      label: `depuis ${count} ${shown}${plural}`,
                  }
                : null;
        },
    },
    lastDays("cette semaine|la semaine derniere|depuis une semaine|ces derniers jours", 7, "depuis une semaine"),
    lastDays("ce mois ci|ce mois|le mois dernier|depuis le mois dernier", 30, "depuis un mois"),
    lastDays("ces derniers mois|ces derniers temps", 182, "depuis six mois"),
    {
        pattern: anyOf("(?:depuis le debut de )?(?:cette annee|l annee en cours)", "depuis le debut de l annee"),
        read: (_, now) => ({
            criteria: { since: utc(now.getUTCFullYear(), 0, 1) },
            label: "cette année",
        }),
    },
    {
        pattern: anyOf("(?:depuis )?l an(?:nee)? (?:derniere?|passee?|precedente?)"),
        read: (_, now) => {
            const year = now.getUTCFullYear() - 1;
            return during({ year }, { year }, `en ${year}`);
        },
    },
    {
        pattern: anyOf("depuis la dissolution(?: de 2024)?", "depuis les (?:elections )?legislatives de 2024"),
        read: () => ({
            criteria: { since: utc(2024, 6, 18) },
            label: "depuis la dissolution de 2024",
        }),
    },
    // Législature
    {
        pattern: anyOf(
            "(?:la )?(1[4-9])(?:e|eme)? legislature",
            "legislature (1[4-9])",
            "(?:la )?(xive|xve|xvie|xviie) legislature",
        ),
        read: (match) => {
            const [, ordinal, after, roman = ""] = match;
            return legislatureOf(Number(ordinal ?? after ?? ROMAN_LEGISLATURES[roman]));
        },
    },
    {
        pattern: anyOf("cette legislature", "(?:la )?legislature (?:actuelle|en cours)", "(?:l )?actuelle legislature"),
        read: (_, now) => legislatureOf(currentLegislature(now)),
    },
    {
        pattern: anyOf("(?:la )?(?:derniere|precedente) legislature", "(?:la )?legislature (?:precedente|passee)"),
        read: (_, now) => legislatureOf(currentLegislature(now) - 1),
    },
];

/** La législature en place à cette date (secondes) ; 2024 finit sous la 17e. */
export const legislatureAt = (seconds: number): number =>
    LEGISLATURE_STARTS.find((legislature) => legislature.start <= seconds * 1000)?.number ?? 14;

// ─── Type, réponse, ordre ───────────────────────────────────────────────────

const fixed = (pattern: RegExp, criteria: DetectedCriteria, label: string): QueryRule => ({
    pattern,
    read: () => ({ criteria, label }),
});

const KIND_RULES: QueryRule[] = [
    fixed(anyOf("questions? orales? sans debats?", "qosd"), { type: "QOSD" }, "questions orales sans débat"),
    fixed(
        anyOf("questions? (?:orales? )?(?:au|du) gouvernement", "questions? d actualite", "qag"),
        { type: "QG" },
        "questions au Gouvernement",
    ),
    fixed(anyOf("questions? ecrites?", "qe"), { type: "QE" }, "questions écrites"),
];

const ANSWER_RULES: QueryRule[] = [
    fixed(
        anyOf(
            "(?:(?:restees?|toujours|encore) )?sans (?:aucune )?reponses?",
            "non repondues?",
            "pas (?:encore )?(?:eu |recu )?de reponses?",
            "(?:auxquelles? )?(?:le gouvernement )?n a(?:vait)? pas (?:encore )?repondu",
            "(?:qui )?attend(?:ent)? (?:toujours |encore )?(?:une )?reponses?",
            "en attente de reponses?",
            "restees? lettre morte",
        ),
        { answered: false },
        "sans réponse",
    ),
    fixed(
        anyOf(
            "avec (?:une |des )?reponses?",
            "ayant (?:recu|obtenu) (?:une )?reponse",
            "(?:qui )?(?:a|ont) (?:recu|obtenu) (?:une )?reponse",
            "(?:deja )?repondues?",
        ),
        { answered: true },
        "avec réponse",
    ),
];

/** « les dernières questions » : l'ordre, et le contenu nommé. */
const ordered = (pattern: RegExp, sort: "recent" | "oldest", label: string): QueryRule => ({
    pattern,
    read: (match) => ({ criteria: { sort, ...(match[0].includes("question") && { kind: "questions" }) }, label }),
});

const ORDER_RULES: QueryRule[] = [
    ordered(
        /\b(?:les |la |le )?(?:dernieres?|derniers?) (?=(?:motions?|votes?|scrutins?|lois?|amendements?|debats?|discours|dossiers?|commissions?|missions?|rapports?|declarations?|questions? prioritaires?)\b)/,
        "recent",
        "les plus récents d'abord",
    ),
    ordered(
        anyOf(
            "(?:les )?(?:dernieres|nouvelles|plus recentes) questions",
            "questions (?:les )?(?:plus )?recentes",
            "(?:les )?plus recent(?:es?|s)(?: d abord)?",
            "recemment|dernierement",
            "(?:classees?|triees?) par date",
        ),
        "recent",
        "les plus récentes d'abord",
    ),
    ordered(
        anyOf(
            "(?:les )?(?:premieres|plus anciennes) questions",
            "questions les plus anciennes",
            "(?:les )?plus ancien(?:nes?|s)?(?: d abord)?",
            "(?:par )?ordre chronologique",
        ),
        "oldest",
        "les plus anciennes d'abord",
    ),
];

// ─── Contenus ───────────────────────────────────────────────────────────────

const SORT = "(?: (adoptee?s?|rejetee?s?))?";

/** « amendements adoptés » : le contenu, et le sort demandé. */
const contentRule = (words: string, kind: SearchKind, label: string): QueryRule => ({
    pattern: new RegExp(`\\b(?:${words})${SORT}\\b`),
    read: (match) => detectContent(kind, label, match[1]),
});

function detectContent(kind: SearchKind, label: string, sort: string | undefined): Detection {
    if (!sort) return { criteria: { kind }, label };
    const adopted = sort.startsWith("adopt");
    return {
        criteria: { kind, outcome: adopted ? "adopted" : "rejected" },
        label: `${label} ${adopted ? "adoptés" : "rejetés"}`,
    };
}

const CONTENT_RULES: QueryRule[] = [
    contentRule("(?:sous )?amendements?(?! constitutionnels?)", "amendments", "amendements"),
    contentRule("scrutins?(?: publics?| solennels?| ordinaires?)?", "ballots", "scrutins"),
    contentRule("dossiers? legislatifs?|(?:projets?|propositions?) de (?:loi|resolution)", "dossiers", "dossiers"),
    contentRule(
        "prises? de parole|interventions? (?:en seance|a l assemblee)|(?:dans les )?debats",
        "speeches",
        "débats",
    ),
    contentRule("questions", "questions", "questions"),
];

// ─── Les mots de chaque contenu ─────────────────────────────────────────────

/*
 * Trois façons pour un mot de désigner un contenu :
 *  - `named` : en tête de phrase, seul ou suivi de « sur », « contre »…, il
 *    demande ce contenu seul et n'est pas cherché (« votes sur l'eau ») ;
 *  - `kept` : en tête de phrase, il demande ce contenu seul mais reste le sujet
 *    cherché (« toutes les motions de censure ») ;
 *  - `suggested` : n'importe où, il le fait seulement passer en premier (« la loi
 *    Duplomb »). Les mots `named` et `kept` en font partie d'office.
 * Les amendements, scrutins, questions et débats nommés au milieu d'une phrase
 * sont aussi lus par `CONTENT_RULES`. L'ordre du tableau départage deux
 * suggestions.
 */
type ContentWords = {
    kind: SearchKind;
    label: string;
    named?: string[];
    kept?: string[];
    /** Le sort peut suivre : « votes rejetés ». */
    sorted?: boolean;
    suggested?: string[];
};

const CONTENT_WORDS: ContentWords[] = [
    {
        // Avant les scrutins : une « explication de vote » est une prise de parole.
        kind: "speeches",
        label: "débats",
        named: [
            "debats?",
            "discours",
            "interventions?",
            "allocutions?",
            "comptes? rendus?",
            "explications? de votes?",
            "rappels? au reglement",
            "discussions? generales?",
        ],
        kept: ["declarations? de politique generale"],
        suggested: ["prises? de parole", "(?:a|ont) (?:dit|declare)", "orateurs?", "oratrices?", "hemicycle", "seances?"],
    },
    {
        kind: "ballots",
        label: "scrutins",
        named: ["votes?", "ce qui (?:a ete|s est) vote"],
        kept: [
            "motions? de (?:censure|rejet|renvoi)(?: prealable)?",
            "motions? referendaires?",
            "motions? d ajournement",
            "votes? de confiance",
        ],
        sorted: true,
        suggested: [
            "scrutins?",
            "(?:a|ont|avait|avaient|qui) vote(?:nt)?",
            "abstentions?",
            "abstenue?s?",
            "censures?",
            "49 ?3",
        ],
    },
    {
        kind: "dossiers",
        label: "dossiers",
        named: ["lois?", "textes? de loi", "dossiers?", "legislations?"],
        kept: [
            "lois? de finances",
            "lois? de financement",
            "lois? organiques?",
            "lois? constitutionnelles?",
            "lois? de programmation",
            "commissions? d enquete",
            "missions? d information",
            "rapports? d information",
        ],
        suggested: [
            "textes?",
            "(?:projets?|propositions?) de (?:loi|resolution)",
            "plf",
            "plfss",
            "traites?",
            "conventions? internationales?",
            "navette",
            "promulguee?s?",
            "promulgation",
            "ratification",
        ],
    },
    {
        kind: "questions",
        label: "questions",
        named: ["questions?", "interrogations?", "interpellations?"],
        kept: ["questions? prioritaires? de constitutionnalite"],
        suggested: ["qag", "qosd", "qe", "reponses? (?:du|des) (?:gouvernement|ministres?)"],
    },
    {
        kind: "amendments",
        label: "amendements",
        suggested: ["(?:sous )?amendements?", "amender", "amendee?s?"],
    },
];

const either = (words: string[]) => `(?:${words.join("|")})`;

/** La tête de phrase ; `_` : un mot déjà lu (« montre-moi », une date) ne la retire pas. */
const HEAD = "^(?:_ )*(?:(?:toutes|tous|toute|tout) )?(?:(?:les|la|le|l|des|une|un) )?";
/** Ce qui peut suivre un mot qui nomme : un sujet annoncé, une date déjà lue, ou rien. */
const AFTER_NAME = "(?= (?:sur|contre|pour|concernant|a propos|au sujet|_)\\b|$)";

/** « débat à l'Assemblée sur… » : le lieu ne change pas le sujet. */
const PLACE = "(?: (?:a l assemblee(?: nationale)?|en seance|dans l hemicycle))?";

const namedRule = (pattern: string, kind: SearchKind, label: string): QueryRule => ({
    pattern: new RegExp(pattern),
    read: (match) => ({ ...detectContent(kind, label, match[1]), yields: true }),
});

/** « motions de censure adoptées » : le sort seul, les mots qui précèdent restent cherchés. */
const KEPT_OUTCOME_RULES: QueryRule[] = CONTENT_WORDS.filter(({ kept, sorted }) => kept && sorted).map(
    ({ kept = [] }) => ({
        pattern: new RegExp(`(?<=${HEAD}${either(kept)} )(adoptee?s?|rejetee?s?)\\b`),
        read: (match) => {
            const adopted = match[1]?.startsWith("adopt");
            return {
                criteria: { outcome: adopted ? "adopted" : "rejected" },
                label: adopted ? "adoptés" : "rejetés",
            };
        },
    }),
);

/* Les mots gardés d'abord : « loi de finances » ne doit pas être lu comme « loi ». */
const NAMED_RULES: QueryRule[] = [
    ...KEPT_OUTCOME_RULES,
    ...CONTENT_WORDS.flatMap(({ kind, label, kept }) =>
        kept ? [namedRule(`${HEAD}(?=${either(kept)}\\b)`, kind, label)] : [],
    ),
    ...CONTENT_WORDS.flatMap(({ kind, label, named, sorted }) =>
        named ? [namedRule(`${HEAD}${either(named)}${PLACE}${sorted ? SORT : ""}${AFTER_NAME}`, kind, label)] : [],
    ),
];

/** La phrase porte des mots qui sont son sujet : aucune autre règle ne doit les retirer. */
export const KEPT_SUBJECT = new RegExp(`\\b${either(CONTENT_WORDS.flatMap(({ kept = [] }) => kept))}\\b`);

/** Les contenus que la phrase suggère, à placer en premier sans écarter les autres. */
export const suggestedKinds = (sentence: string): SearchKind[] =>
    CONTENT_WORDS.filter(({ named = [], kept = [], suggested = [] }) =>
        new RegExp(`\\b${either([...named, ...kept, ...suggested])}\\b`).test(sentence),
    ).map(({ kind }) => kind);

// ─── Gouvernements ──────────────────────────────────────────────────────────

/** Dates d'exercice (table `organes`, types `GOUVERNEMENT` ; avant 2022, dates publiques). */
const GOVERNMENTS = [
    { name: "Philippe", words: "(?:edouard )?philippe", from: utc(2017, 4, 15), to: utc(2020, 6, 2) },
    { name: "Castex", words: "(?:jean )?castex", from: utc(2020, 6, 3), to: utc(2022, 4, 16) },
    { name: "Borne", words: "(?:elisabeth )?borne", from: utc(2022, 4, 17), to: utc(2024, 0, 9) },
    { name: "Attal", words: "(?:gabriel )?attal", from: utc(2024, 0, 10), to: utc(2024, 8, 5) },
    { name: "Barnier", words: "(?:michel )?barnier", from: utc(2024, 8, 6), to: utc(2024, 11, 13) },
    { name: "Bayrou", words: "(?:francois )?bayrou", from: utc(2024, 11, 14), to: utc(2025, 8, 9) },
    { name: "Lecornu", words: "(?:sebastien )?lecornu", from: utc(2025, 8, 10), to: null },
];

const GOVERNMENT_RULES: QueryRule[] = GOVERNMENTS.map(({ name, words, from, to }) =>
    fixed(
        anyOf(`(?:(?:sous|pendant|durant|depuis) )?(?:le )?gouvernement (?:de |d )?${words}`, `sous ${words}`),
        to === null ? { since: from } : { since: from, until: to },
        `gouvernement ${name}`,
    ),
);
/** Devant le mot final : le contenu, puis un sujet ; « enfants adoptés » reste un sujet. */
const takesOutcome = (before: string[]) => {
    const words = before.filter((word) => word !== "_" && word !== "les");
    const [content = ""] = words;
    const last = words.at(-1) ?? "";
    return ["amendements", "scrutins", "votes"].includes(content) && words.length > 1 && !["enfants", "animaux"].includes(last);
};

/** « amendements sur l'eau adoptés » : le sort rejeté en fin de phrase. */
const TRAILING_OUTCOME_RULE: QueryRule = {
    pattern: /\b(?:adoptee?s?|rejetee?s?)$/,
    read: (match) => {
        if (!takesOutcome(match.input.slice(0, match.index).trim().split(" "))) return null;
        const adopted = match[0].startsWith("adopt");
        return { criteria: { outcome: adopted ? "adopted" : "rejected" }, label: adopted ? "adoptés" : "rejetés" };
    },
};

/** L'ordre compte : une expression lue retire ses mots aux suivantes. */
export const QUERY_RULES: QueryRule[] = [
    ...GOVERNMENT_RULES,
    ...KIND_RULES,
    ...ANSWER_RULES,
    ...DATE_RULES,
    ...ORDER_RULES,
    TRAILING_OUTCOME_RULE,
    ...CONTENT_RULES,
    ...NAMED_RULES,
];

// ─── Demandes ───────────────────────────────────────────────────────────────

/** « Montre-moi… », « liste des… » : la phrase est une demande ; ces mots ne sont pas un sujet. */
export const REQUEST_PATTERN = new RegExp(
    "^(?:(?:bonjour|salut|svp|s il (?:te|vous) plait|stp) )?(?:" +
        [
            "(?:peux tu |pouvez vous |pourrais tu |pourriez vous )?(?:me |nous )?(?:montre|montrer|donne|donner|affiche|afficher|liste|lister|trouve|trouver|sors|sortir|presente|presenter|indique|indiquer|dis|dire|explique|expliquer|retrouve|retrouver|recherche moi)(?:z)?(?: moi| nous)?",
            "(?:je |on )?(?:veux|voudrais|souhaite|souhaiterais|aimerais|cherche|desire|dois|peux tu)(?: (?:voir|savoir|connaitre|trouver|consulter|comprendre|obtenir|avoir))?",
            "(?:j )(?:aimerais|ai besoin de|aimerai)(?: (?:voir|savoir|connaitre|trouver))?",
            "cherche(?:z)?",
            "(?:la )?liste (?:complete )?(?:de |des )?(?:les )?",
            "tout ce qu(?:i)? (?:a ete |est )?(?:dit |demande |ecrit )?(?:sur )?",
            "toutes les questions",
            "quoi de neuf(?: sur)?",
            "qu en est il(?: de| des| du)?",
            "ou trouver",
            "des (?:infos?|informations?|nouvelles) (?:sur|a propos de)",
            "y a t il",
            "est ce qu",
            "comment",
            "pourquoi",
        ].join("|") +
        ")\\b",
);

/** Une phrase qui commence ainsi est une demande, pas un sujet. */
export const REQUEST_START_PATTERN =
    /^(les )?(amendements|votes|scrutins|debats|deputes|deputees|elus|elues|femmes deputees|jeunes deputes)\b|^(ou en est|compar\w*|evolution du nombre|classement|top \d+|combien)\b/;
