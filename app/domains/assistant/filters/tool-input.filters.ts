import type { ContentKind } from "@/app/domains/assistant/entities/content.entity";
import { CONTENT_KINDS, isContentKind } from "@/app/domains/assistant/references/content-kinds";

/** Paramètres d'un outil, écrits par le modèle : rien n'y est sûr. */
export type ToolInput = Record<string, unknown>;

const ID = /^[\w-]{1,80}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export const asInput = (value: unknown): ToolInput =>
    typeof value === "object" && value !== null && !Array.isArray(value) ? (value as ToolInput) : {};

export const readText = (value: unknown) => (typeof value === "string" ? value.trim().slice(0, 300) : "");

/** Une liste de textes, ou un seul ; les guillemets fermeraient l'expression exacte. */
export const readTexts = (value: unknown): string[] =>
    [...new Set((Array.isArray(value) ? value : [value]).map((one) => readText(one).replaceAll('"', " ").trim()).filter(Boolean))];

export const readId = (value: unknown) => (typeof value === "string" && ID.test(value) ? value : null);

export const readKind = (value: unknown): ContentKind | null => (isContentKind(value) ? value : null);

export const readPositive = (value: unknown, fallback: number) => {
    const number = readNumber(value);
    return typeof number === "number" && Number.isInteger(number) && number > 0 ? number : fallback;
};

/** Le modèle écrit un numéro tantôt en nombre, tantôt en texte (« "17" »). */
export const readNumber = (value: unknown): unknown => (typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value);

function readDay(value: unknown): number | null {
    if (typeof value !== "string" || !DAY.test(value)) return null;
    const time = Date.parse(`${value}T00:00:00Z`);
    return Number.isNaN(time) ? null : time / 1000;
}

const oneOf = (field: string, ids: string[]) => `${field} IN [${ids.map((id) => JSON.stringify(id)).join(", ")}]`;

/** Les champs d'un scrutin qui listent, pour chaque position, les députés et les groupes. */
const VOTE_FIELDS = { pour: ["forUids", "forGroups"], contre: ["againstUids", "againstGroups"], abstention: ["abstentionUids", "abstentionGroups"] } as const;
type Position = keyof typeof VOTE_FIELDS;
const POSITIONS = Object.keys(VOTE_FIELDS) as Position[];

export const isDeputyId = (id: string) => /^PA\d+$/.test(id);

/** Tous ont pris cette position. */
const allVoted = (position: Position, voters: string[]) =>
    `(${voters.map((id) => `${VOTE_FIELDS[position][isDeputyId(id) ? 0 : 1]} = ${JSON.stringify(id)}`).join(" AND ")})`;

/** Une liste écrite par le modèle, ou une seule valeur ; `null` si un élément n'est pas un identifiant. */
function readIds(value: unknown): string[] | null {
    const values = typeof value === "string" && value ? [value] : value;
    if (values === undefined) return [];
    if (!Array.isArray(values)) return null;
    const ids = values.map(readId).filter((id) => id !== null);
    return ids.length === values.length ? ids : null;
}

/** Les députés dont la recherche parle, pour dire comment chacun a voté. */
export const askedDeputies = (input: ToolInput): string[] =>
    [...new Set(["deputes", ...POSITIONS, "meme_vote"].flatMap((name) => readIds(input[name]) ?? []).filter(isDeputyId))];

/**
 * Les filtres du moteur, et les paramètres refusés. Un filtre impossible n'est
 * pas ignoré : le modèle croirait que les résultats en tiennent compte.
 */
export function readFilters(kind: ContentKind, input: ToolInput): { filters: string[]; problems: string[] } {
    const rule = CONTENT_KINDS[kind];
    const filters: string[] = [];
    const problems: string[] = [];

    const list = (name: string, fields: string[] | undefined) => {
        const ids = readIds(input[name]);
        if (ids?.length === 0) return;
        if (!fields) problems.push(`Le filtre « ${name} » n'existe pas pour « ${kind} ».`);
        else if (!ids) problems.push(`« ${name} » attend une liste d'identifiants.`);
        else filters.push(`(${fields.map((field) => oneOf(field, ids)).join(" OR ")})`);
    };
    list("deputes", rule.deputy);
    list("groupes", rule.group ? [rule.group] : undefined);
    list("dossier", rule.dossier ? [rule.dossier] : undefined);

    for (const name of [...POSITIONS, "meme_vote"] as const) {
        const voters = readIds(input[name]);
        if (voters?.length === 0) continue;
        if (!rule.voted) problems.push(`Le filtre « ${name} » n'existe que pour « scrutins ».`);
        else if (!voters) problems.push(`« ${name} » attend une liste d'identifiants.`);
        else if (name !== "meme_vote") filters.push(allVoted(name, voters));
        else if (voters.length < 2) problems.push("« meme_vote » attend au moins deux députés ou groupes.");
        else filters.push(`(${POSITIONS.map((position) => allVoted(position, voters)).join(" OR ")})`);
    }

    for (const [name, value] of Object.entries(asInput(input.avec))) {
        const values = (Array.isArray(value) ? value : [value]).filter((one) => ["string", "number", "boolean"].includes(typeof one)).map(String);
        const field = Object.hasOwn(rule.groupings, name) ? rule.groupings[name]?.field : undefined;
        if (!field) problems.push(`« avec » : « ${name} » n'existe pas pour « ${kind} » (${Object.keys(rule.groupings).join(", ")}).`);
        else if (!values.length) problems.push(`« avec » : « ${name} » attend une valeur.`);
        else filters.push(oneOf(field, values));
    }

    const legislature = readNumber(input.legislature);
    if (legislature !== undefined) {
        if (rule.legislature && Number.isInteger(legislature)) filters.push(`legislature = ${legislature}`);
        else problems.push(`Le filtre « legislature » est invalide pour « ${kind} ».`);
    }
    for (const [name, operator, shift] of [["depuis", ">=", 0], ["jusqu_au", "<", 86_400]] as const) {
        if (input[name] === undefined) continue;
        const day = readDay(input[name]);
        if (rule.dated && day !== null) filters.push(`date ${operator} ${day + shift}`);
        else problems.push(`Le filtre « ${name} » est invalide pour « ${kind} » (AAAA-MM-JJ).`);
    }
    return { filters, problems };
}
