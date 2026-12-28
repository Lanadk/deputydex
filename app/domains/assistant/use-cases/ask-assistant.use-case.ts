import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { mentionsIn, NO_MENTIONS } from "@/app/domains/assistant/answer-mentions";
import type { AssistantAnswerDTO, AssistantMentionsDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";
import type { ToolAnswer } from "@/app/domains/assistant/entities/model-turn.entity";
import type { AssistantRequest } from "@/app/domains/assistant/filters/assistant-request.filters";
import { numbersIn, unverifiedNumbers } from "@/app/domains/assistant/number-check";
import { assistantInstructions } from "@/app/domains/assistant/references/assistant-instructions";
import { toolDefinitions } from "@/app/domains/assistant/references/tool-definitions";
import type { IContentRepository } from "@/app/domains/assistant/repositories/IContentRepository";
import type { IAssistantModelRepository } from "@/app/domains/assistant/repositories/IAssistantModelRepository";
import { createSourceBook } from "@/app/domains/assistant/source-book";
import { runToolUseCase, type ToolRepositories } from "@/app/domains/assistant/use-cases/run-tool.use-case";

/** Allers-retours avec le modèle pour une question : chacun est facturé. */
export const MAX_TURNS = 10;

const LAST_CALL = "C'était la dernière recherche possible. Réponds maintenant avec ce que tu as trouvé, et dis ce qui manque.";
const REFUSED = "Je ne peux pas répondre à cette question.";
const INCOMPLETE = "Je n'ai pas pu terminer la recherche. Essayez une question plus précise.";

/** Les référentiels sont petits (moins de mille députés) : on les lit en entier. */
const EVERYTHING = { words: "", phrase: "", filters: [], sort: [], offset: 0, limit: 10_000 };

/** Sans les noms, la réponse reste complète : une panne ici ne la fait pas perdre. */
async function readMentions(contents: IContentRepository, text: string): Promise<AssistantMentionsDTO> {
    const found = await fromRepository(() => Promise.all([contents.search("deputes", EVERYTHING), contents.search("groupes", EVERYTHING)]));
    if (isErr(found)) return NO_MENTIONS;
    const [deputies, groups] = found.data;
    return mentionsIn(text, deputies.items, groups.items);
}

/** Le modèle demande des outils jusqu'à pouvoir répondre à la question. */
export async function askAssistantUseCase(
    model: IAssistantModelRepository,
    repositories: ToolRepositories,
    { question, history }: AssistantRequest,
    now: Date,
): Promise<Result<AssistantAnswerDTO, "DB_ERROR">> {
    const sources = createSourceBook();
    const usage: AssistantAnswerDTO["usage"] = { inputTokens: 0, outputTokens: 0, searches: 0, documents: 0, costEuros: 0 };
    const today = now.toISOString().slice(0, 10);
    // Reprendre un nombre de la question ou la date du jour n'est pas l'inventer.
    const known = numbersIn([today, question, history.map((exchange) => exchange.question)]);
    const session = model.open({
        instructions: assistantInstructions(today),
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
        // Un seul appel au prix inconnu, et le total l'est aussi.
        usage.costEuros = usage.costEuros === null || turn.usage.costEuros === null ? null : usage.costEuros + turn.usage.costEuros;

        if (turn.kind === "answer") {
            const numbered = sources.number(turn.text);
            const mentions = await readMentions(repositories.contents, numbered.text);
            return ok({ status: "answered", ...numbered, mentions, unverifiedNumbers: unverifiedNumbers(numbered.text, known), usage });
        }
        if (turn.kind === "stopped") {
            const refused = turn.reason === "refusal";
            return ok({ status: refused ? "refused" : "incomplete", text: refused ? REFUSED : INCOMPLETE, memory: "", sources: [], figures: [], cards: [], mentions: NO_MENTIONS, unverifiedNumbers: [], usage });
        }

        answers = [];
        const lastCall = round === MAX_TURNS - 2 ? { consigne: LAST_CALL } : {};
        // L'un après l'autre : les numéros de source suivent l'ordre des demandes.
        for (const call of turn.calls) {
            usage.searches++;
            const result = await runToolUseCase(repositories, sources, call);
            // Une panne du moteur arrête tout : le modèle y verrait une absence de résultat.
            if (isErr(result)) return result;
            usage.documents = sources.size();
            if (!result.data.failed) for (const found of numbersIn(result.data.content)) known.push(found);
            answers.push({ id: call.id, content: JSON.stringify({ ...result.data.content, ...lastCall }), failed: result.data.failed });
        }
    }
    return ok({ status: "incomplete", text: INCOMPLETE, memory: "", sources: [], figures: [], cards: [], mentions: NO_MENTIONS, unverifiedNumbers: [], usage });
}
