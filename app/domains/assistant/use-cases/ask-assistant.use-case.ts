import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import type { AssistantAnswerDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";
import type { ToolAnswer } from "@/app/domains/assistant/entities/model-turn.entity";
import type { AssistantRequest } from "@/app/domains/assistant/filters/assistant-request.filters";
import { assistantInstructions } from "@/app/domains/assistant/references/assistant-instructions";
import { toolDefinitions } from "@/app/domains/assistant/references/tool-definitions";
import type { IAssistantModelRepository } from "@/app/domains/assistant/repositories/IAssistantModelRepository";
import { createSourceBook } from "@/app/domains/assistant/source-book";
import { runToolUseCase, type ToolRepositories } from "@/app/domains/assistant/use-cases/run-tool.use-case";

/** Allers-retours avec le modèle pour une question : chacun est facturé. */
export const MAX_TURNS = 10;

const LAST_CALL = "C'était la dernière recherche possible. Réponds maintenant avec ce que tu as trouvé, et dis ce qui manque.";
const REFUSED = "Je ne peux pas répondre à cette question.";
const INCOMPLETE = "Je n'ai pas pu terminer la recherche. Essayez une question plus précise.";

/** Le modèle demande des outils jusqu'à pouvoir répondre à la question. */
export async function askAssistantUseCase(
    model: IAssistantModelRepository,
    repositories: ToolRepositories,
    { question, history }: AssistantRequest,
    now: Date,
): Promise<Result<AssistantAnswerDTO, "DB_ERROR">> {
    const sources = createSourceBook();
    const usage = { inputTokens: 0, outputTokens: 0, toolCalls: 0 };
    const session = model.open({
        instructions: assistantInstructions(now.toISOString().slice(0, 10)),
        tools: toolDefinitions(repositories.statistics.list()),
        question,
        history,
    });

    let answers: ToolAnswer[] = [];
    for (let round = 0; round < MAX_TURNS; round++) {
        const given = answers;
        const next = await fromRepository(() => session.next(given));
        if (isErr(next)) return next;
        const turn = next.data;
        usage.inputTokens += turn.usage.inputTokens;
        usage.outputTokens += turn.usage.outputTokens;

        if (turn.kind === "answer") return ok({ status: "answered", ...sources.number(turn.text), usage });
        if (turn.kind === "stopped") {
            const refused = turn.reason === "refusal";
            return ok({ status: refused ? "refused" : "incomplete", text: refused ? REFUSED : INCOMPLETE, memory: "", sources: [], usage });
        }

        answers = [];
        const lastCall = round === MAX_TURNS - 2 ? { consigne: LAST_CALL } : {};
        // L'un après l'autre : les numéros de source suivent l'ordre des demandes.
        for (const call of turn.calls) {
            usage.toolCalls++;
            const result = await runToolUseCase(repositories, sources, call);
            // Une panne du moteur arrête tout : le modèle y verrait une absence de résultat.
            if (isErr(result)) return result;
            answers.push({ id: call.id, content: JSON.stringify({ ...result.data.content, ...lastCall }), failed: result.data.failed });
        }
    }
    return ok({ status: "incomplete", text: INCOMPLETE, memory: "", sources: [], usage });
}
