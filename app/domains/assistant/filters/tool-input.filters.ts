import type { ContentKind } from "@/app/domains/assistant/entities/content.entity";
import { CONTENT_KINDS, isContentKind } from "@/app/domains/assistant/references/content-kinds";

/** Paramètres d'un outil, écrits par le modèle : rien n'y est sûr. */
export type ToolInput = Record<string, unknown>;

const ID = /^[\w-]{1,80}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export const asInput = (value: unknown): ToolInput =>
    typeof value === "object" && value !== null && !Array.isArray(value) ? (value as ToolInput) : {};

export const readText = (value: unknown) => (typeof value === "string" ? value.trim().slice(0, 300) : "");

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

/**
 * Les filtres du moteur, et les paramètres refusés. Un filtre impossible n'est
 * pas ignoré : le modèle croirait que les résultats en tiennent compte.
 */
export function readFilters(kind: ContentKind, input: ToolInput): { filters: string[]; problems: string[] } {
    const rule = CONTENT_KINDS[kind];
    const filters: string[] = [];
    const problems: string[] = [];

    const list = (name: string, fields: string[] | undefined) => {
        const values = typeof input[name] === "string" && input[name] ? [input[name]] : input[name];
        if (values === undefined || (Array.isArray(values) && !values.length)) return;
        const ids = Array.isArray(values) ? values.map(readId) : [null];
        if (!fields) problems.push(`Le filtre « ${name} » n'existe pas pour « ${kind} ».`);
        else if (ids.includes(null)) problems.push(`« ${name} » attend une liste d'identifiants.`);
        else filters.push(`(${fields.map((field) => oneOf(field, ids as string[])).join(" OR ")})`);
    };
    list("deputes", rule.deputy);
    list("groupes", rule.group ? [rule.group] : undefined);
    list("dossier", rule.dossier ? [rule.dossier] : undefined);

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
