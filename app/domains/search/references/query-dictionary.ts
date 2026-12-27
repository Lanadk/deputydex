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
import type { SearchNotice } from "@/app/domains/search/dto/search-result.dto";

export type DetectedCriteria = Partial<{
  type: TypeQuestion;
  legislature: number;
  answered: boolean;
  sort: "recent" | "oldest";
  since: number;
  until: number;
}>;

export type Detection = { criteria: DetectedCriteria; label: string };

/** Renvoie `null` quand le texte reconnu n'a finalement pas de sens (année impossible). */
export type QueryRule = {
  pattern: RegExp;
  read: (match: RegExpExecArray, now: Date) => Detection | null;
};

/** Écrit une expression longue morceau par morceau ; l'un des morceaux suffit. */
const anyOf = (...parts: string[]) =>
  new RegExp(`\\b(?:${parts.join("|")})\\b`);

// ─── Dates ──────────────────────────────────────────────────────────────────

const SECONDS_PER_DAY = 86_400;
/** Avant, aucune donnée : « en 1958 » reste un mot cherché. */
const FIRST_YEAR = 2012;
const MONTHS =
  "janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre".split(
    " ",
  );
const MONTH_NAMES =
  "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split(
    " ",
  );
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

const utc = (year: number, month: number, day: number) =>
  Date.UTC(year, month, day) / 1000;
/** Le jour 0 d'un mois est le dernier du précédent. */
const lastDayOf = (year: number, month: number) => utc(year, month + 1, 0);
const daysAgo = (now: Date, days: number) =>
  (Math.floor(now.getTime() / 1000 / SECONDS_PER_DAY) - days) * SECONDS_PER_DAY;
const possibleYear = (year: number, now: Date) =>
  year >= FIRST_YEAR && year <= now.getUTCFullYear();

/** Un intervalle ; `month` absent : l'année entière. */
type Moment = { year: number; month?: number };
const startOf = ({ year, month }: Moment) => utc(year, month ?? 0, 1);
const endOf = ({ year, month }: Moment) => lastDayOf(year, month ?? 11);
const nameOf = ({ year, month }: Moment) =>
  month === undefined ? `${year}` : `${MONTH_NAMES[month]} ${year}`;

const moment = (
  year: string | undefined,
  month: string | undefined,
  now: Date,
): Moment | null => {
  const value = Number(year);
  if (!possibleYear(value, now)) return null;
  return month
    ? { year: value, month: MONTHS.indexOf(month) }
    : { year: value };
};

const during = (from: Moment, to: Moment, label: string): Detection => ({
  criteria: { since: startOf(from), until: endOf(to) },
  label,
});

/** Règle portant sur un moment : « [mot] (mars) 2025 ». */
const momentRule = (
  words: string,
  build: (when: Moment) => Detection,
): QueryRule => ({
  pattern: new RegExp(
    `\\b(?:${words}) (?:(?:le )?mois de )?(?:${MONTH} )?${YEAR}\\b`,
  ),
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
  LEGISLATURE_STARTS.find((legislature) => legislature.start <= now.getTime())
    ?.number ?? 17;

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
      return (
        from && to && during(from, to, `de ${nameOf(from)} à ${nameOf(to)}`)
      );
    },
  },
  // Semestres et trimestres
  {
    pattern: new RegExp(
      `\\b(?:(?:au|le|en|du) )?(premier|1er|second|deuxieme|2e) semestre (?:de )?${YEAR}\\b`,
    ),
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
  momentRule(
    "en|de l annee|pendant l annee|pendant|durant|au cours de|courant|sur l annee|annee",
    (when) => during(when, when, `en ${nameOf(when)}`),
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
  lastDays(
    "cette semaine|la semaine derniere|depuis une semaine|ces derniers jours",
    7,
    "depuis une semaine",
  ),
  lastDays(
    "ce mois ci|ce mois|le mois dernier|depuis le mois dernier",
    30,
    "depuis un mois",
  ),
  lastDays("ces derniers mois|ces derniers temps", 182, "depuis six mois"),
  {
    pattern: anyOf(
      "(?:depuis le debut de )?(?:cette annee|l annee en cours)",
      "depuis le debut de l annee",
    ),
    read: (_, now) => ({
      criteria: { since: utc(now.getUTCFullYear(), 0, 1) },
      label: "cette année",
    }),
  },
  {
    pattern: anyOf(
      "(?:depuis )?l an(?:nee)? (?:derniere?|passee?|precedente?)",
    ),
    read: (_, now) => {
      const year = now.getUTCFullYear() - 1;
      return during({ year }, { year }, `en ${year}`);
    },
  },
  {
    pattern: anyOf(
      "depuis la dissolution(?: de 2024)?",
      "depuis les (?:elections )?legislatives de 2024",
    ),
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
      return legislatureOf(
        Number(ordinal ?? after ?? ROMAN_LEGISLATURES[roman]),
      );
    },
  },
  {
    pattern: anyOf(
      "cette legislature",
      "(?:la )?legislature (?:actuelle|en cours)",
      "(?:l )?actuelle legislature",
    ),
    read: (_, now) => legislatureOf(currentLegislature(now)),
  },
  {
    pattern: anyOf(
      "(?:la )?(?:derniere|precedente) legislature",
      "(?:la )?legislature (?:precedente|passee)",
    ),
    read: (_, now) => legislatureOf(currentLegislature(now) - 1),
  },
];

// ─── Type, réponse, ordre ───────────────────────────────────────────────────

const fixed = (
  pattern: RegExp,
  criteria: DetectedCriteria,
  label: string,
): QueryRule => ({
  pattern,
  read: () => ({ criteria, label }),
});

const KIND_RULES: QueryRule[] = [
  fixed(
    anyOf("questions? orales? sans debats?", "qosd"),
    { type: "QOSD" },
    "questions orales sans débat",
  ),
  fixed(
    anyOf(
      "questions? (?:orales? )?(?:au|du) gouvernement",
      "questions? d actualite",
      "qag",
    ),
    { type: "QG" },
    "questions au Gouvernement",
  ),
  fixed(
    anyOf("questions? ecrites?", "qe"),
    { type: "QE" },
    "questions écrites",
  ),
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

const ORDER_RULES: QueryRule[] = [
  fixed(
    anyOf(
      "(?:les )?(?:dernieres|nouvelles|plus recentes) questions",
      "questions (?:les )?(?:plus )?recentes",
      "(?:les )?plus recent(?:es?|s)(?: d abord)?",
      "recemment|dernierement",
      "(?:classees?|triees?) par date",
    ),
    { sort: "recent" },
    "les plus récentes d'abord",
  ),
  fixed(
    anyOf(
      "(?:les )?(?:premieres|plus anciennes) questions",
      "questions les plus anciennes",
      "(?:les )?plus ancien(?:nes?|s)?(?: d abord)?",
      "(?:par )?ordre chronologique",
    ),
    { sort: "oldest" },
    "les plus anciennes d'abord",
  ),
];

/** L'ordre compte : une expression lue retire ses mots aux suivantes. */
export const QUERY_RULES: QueryRule[] = [
  ...KIND_RULES,
  ...ANSWER_RULES,
  ...DATE_RULES,
  ...ORDER_RULES,
];

// ─── Demandes, classements, comptages ───────────────────────────────────────

/** « Montre-moi… », « liste des… » : la phrase est une demande ; ces mots ne sont pas un sujet. */
export const REQUEST_PATTERN = new RegExp(
  "^(?:" +
    [
      "(?:peux tu |pouvez vous )?(?:me )?(?:montre|montrer|donne|donner|affiche|afficher|liste|lister|trouve|trouver)(?:z)?(?: moi| nous)?",
      "(?:je |on )?(?:veux|voudrais|souhaite|aimerais|cherche)(?: (?:voir|savoir|connaitre|trouver))?",
      "cherche(?:z)?",
      "(?:la )?liste (?:de |des )?(?:les )?",
      "tout ce qu(?:i)? (?:a ete |est )?(?:dit |demande )?(?:sur )?",
      "toutes les questions",
      "quoi de neuf(?: sur)?",
      "y a t il",
      "est ce qu",
      "comment",
    ].join("|") +
    ")\\b",
);

/** « le plus », « les plus actifs » : avec « députés » ou « qui », la phrase demande un classement. */
export const RANKING_PATTERN = anyOf(
  "(?:le|la|les) plus(?: (?:de fois|souvent|actifs?|actives?|mobilisee?s?|engagee?s?|impliquee?s?))?",
  "(?:le )?top(?: \\d{1,3})?",
  "classement",
  "champions?",
);

/** « combien » : le nombre de résultats y répond, le mot n'est pas cherché. */
export const COUNT_PATTERN = anyOf(
  "combien(?: y a t il)?(?: de| d)?",
  "(?:le )?nombre (?:de|d)",
);

// ─── Ce que la recherche ne couvre pas encore ───────────────────────────────

/** Lu seulement dans une phrase déjà comprise : ailleurs, ces mots sont un sujet. */
export const NOTICE_PATTERNS: { notice: SearchNotice; pattern: RegExp }[] = [
  {
    notice: "votes",
    pattern: anyOf(
      "(?:a|ont|avait|avaient|qui) (?:vote|votes|voter)",
      "scrutins?",
      "motions? de censure",
    ),
  },
  { notice: "amendments", pattern: anyOf("amendements?") },
  {
    notice: "debates",
    pattern: anyOf(
      "qui a (?:dit|declare)",
      "temps de parole",
      "prises? de parole",
      "interventions?",
      "discours",
      "^(?:les )?debats",
    ),
  },
  {
    notice: "texts",
    pattern: anyOf("(?:projets?|propositions?) de loi", "ou en est"),
  },
  {
    notice: "statistics",
    pattern: anyOf(
      "(?:participation|presence|absence|salaire|remuneration|indemnites?|cohesion|score|patrimoine|age) " +
        "(?:des|de|du|d un|d une) (?:deputee?s?|groupes?)",
      "gagne(?:nt)? (?:un|une|les) deputee?s?",
      "declarations? d interets?",
    ),
  },
];

/** Une phrase qui commence ainsi est une demande, pas un sujet. */
export const REQUEST_START_PATTERN =
  /^(les )?(amendements|votes|scrutins|debats)\b|^ou en est\b/;

/** Les mots qui nomment ce qui n'est pas couvert, à ne pas chercher dans les textes. */
export const UNCOVERED_WORDS_PATTERN = anyOf(
  "amendements?",
  "scrutins?",
  "qui a (?:dit|declare)",
  "temps de parole",
  "prises? de parole",
);
