import { err } from "@/app/_shared/result-pattern/result";
import { resultToResponse } from "@/app/_shared/result-pattern/result-to-response";
import { isAssistantEnabled } from "@/app/_shared/assistant/assistant.config";
import { parseAssistantRequest, QUESTION_MAX_LENGTH } from "@/app/domains/assistant/filters/assistant-request.filters";
import { askAssistantUseCase } from "@/app/domains/assistant/use-cases/ask-assistant.use-case";
import { siteStatisticRepository } from "@/app/api/assistant/_statistics/site-statistics";
import { claudeAssistantModelRepository } from "@/app/infrastructure/assistant/repositories/claude-assistant-model.repository";
import { meilisearchContentRepository } from "@/app/infrastructure/assistant/repositories/meilisearch-content.repository";

/**
 * POST /api/assistant { question, history } — réponse rédigée à partir des données du site.
 *
 * Prototype local : introuvable sans `ASSISTANT_ENABLED=true`. Chaque question
 * est facturée, et rien n'est gardé en cache.
 */
export async function POST(req: Request): Promise<Response> {
    if (!isAssistantEnabled()) return resultToResponse(err("NOT_FOUND"));
    const request = parseAssistantRequest(await req.json().catch(() => null));
    if (!request) {
        return resultToResponse(err("INVALID_INPUT"), { INVALID_INPUT: `Question de 1 à ${QUESTION_MAX_LENGTH} caractères attendue` });
    }
    const response = resultToResponse(await askAssistantUseCase(claudeAssistantModelRepository, { contents: meilisearchContentRepository, statistics: siteStatisticRepository }, request, new Date()), {
        DB_ERROR: "L'assistant n'a pas pu répondre",
    });
    response.headers.set("Cache-Control", "no-store");
    return response;
}
