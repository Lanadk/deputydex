export const QUESTION_MAX_LENGTH = 500;

/** La question d'un corps de requête, ou `null` si elle est absente, vide ou trop longue. */
export function parseQuestion(body: unknown): string | null {
    const question = typeof body === "object" && body !== null && "question" in body ? body.question : null;
    if (typeof question !== "string") return null;
    const trimmed = question.trim();
    return trimmed && trimmed.length <= QUESTION_MAX_LENGTH ? trimmed : null;
}
