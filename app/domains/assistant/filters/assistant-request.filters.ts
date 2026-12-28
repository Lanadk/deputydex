import type { ExchangeEntity } from "@/app/domains/assistant/entities/exchange.entity";

export const QUESTION_MAX_LENGTH = 500;
/** Échanges relus à chaque question : au-delà, les plus anciens sont oubliés. */
export const HISTORY_MAX_LENGTH = 10;
const ANSWER_MAX_LENGTH = 20_000;

export interface AssistantRequest {
    question: string;
    history: ExchangeEntity[];
}

function readString(value: unknown, maxLength: number): string | null {
    const text = typeof value === "string" ? value.trim() : "";
    return text && text.length <= maxLength ? text : null;
}

function readExchange(value: unknown): ExchangeEntity | null {
    if (typeof value !== "object" || value === null) return null;
    const question = readString("question" in value ? value.question : null, QUESTION_MAX_LENGTH);
    const answer = readString("answer" in value ? value.answer : null, ANSWER_MAX_LENGTH);
    if (!question || !answer) return null;
    const given: unknown = "unverified" in value ? value.unverified : [];
    const unverified = Array.isArray(given) ? given.filter((one) => typeof one === "string") : [];
    return { question, answer, ...(unverified.length && { unverified }) };
}

/** La question et les échanges précédents d'un corps de requête, ou `null` s'ils sont invalides. */
export function parseAssistantRequest(body: unknown): AssistantRequest | null {
    if (typeof body !== "object" || body === null) return null;
    const question = readString("question" in body ? body.question : null, QUESTION_MAX_LENGTH);
    const given: unknown = "history" in body ? body.history : [];
    if (!question || !Array.isArray(given)) return null;
    const read = given.slice(-HISTORY_MAX_LENGTH).map(readExchange);
    const history = read.filter((exchange) => exchange !== null);
    return history.length === read.length ? { question, history } : null;
}
