import { err } from "@/app/_shared/result-pattern/result";
import { resultToResponse } from "@/app/_shared/result-pattern/result-to-response";
import { parseQuestion, QUESTION_MAX_LENGTH } from "@/app/domains/assistant/filters/question.filters";
import { askAssistantUseCase } from "@/app/domains/assistant/use-cases/ask-assistant.use-case";
import { claudeAssistantModelRepository } from "@/app/infrastructure/assistant/repositories/claude-assistant-model.repository";
import { meilisearchContentRepository } from "@/app/infrastructure/assistant/repositories/meilisearch-content.repository";

/**
 * POST /api/assistant { question } — réponse rédigée à partir des données du site.
 *
 * Prototype local : introuvable sans `ASSISTANT_ENABLED=true`. Chaque question
 * est facturée, et rien n'est gardé en cache.
 */
export async function POST(req: Request): Promise<Response> {
    if (process.env.ASSISTANT_ENABLED !== "true") return resultToResponse(err("NOT_FOUND"));
    const question = parseQuestion(await req.json().catch(() => null));
    if (!question) {
        return resultToResponse(err("INVALID_INPUT"), { INVALID_INPUT: `Question de 1 à ${QUESTION_MAX_LENGTH} caractères attendue` });
    }
    const response = resultToResponse(await askAssistantUseCase(claudeAssistantModelRepository, meilisearchContentRepository, question, new Date()), {
        DB_ERROR: "L'assistant n'a pas pu répondre",
    });
    response.headers.set("Cache-Control", "no-store");
    return response;
}
