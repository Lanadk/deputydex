import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { asksPosition, reviewAnswer } from "@/app/domains/assistant/answer-review";
import { mentionsIn, NO_MENTIONS } from "@/app/domains/assistant/answer-mentions";
import type { AssistantAnswerDTO, AssistantMentionsDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";
import type { ExchangeEntity } from "@/app/domains/assistant/entities/exchange.entity";
import type { ModelTurn, ToolAnswer } from "@/app/domains/assistant/entities/model-turn.entity";
import type { AssistantRequest } from "@/app/domains/assistant/filters/assistant-request.filters";
import { asInput } from "@/app/domains/assistant/filters/tool-input.filters";
import { numbersIn, unverifiedNumbers } from "@/app/domains/assistant/number-check";
import { assistantInstructions } from "@/app/domains/assistant/references/assistant-instructions";
import { toolDefinitions } from "@/app/domains/assistant/references/tool-definitions";
import type { IContentRepository } from "@/app/domains/assistant/repositories/IContentRepository";
import type { IAssistantModelRepository } from "@/app/domains/assistant/repositories/IAssistantModelRepository";
import { citedIds, createSourceBook } from "@/app/domains/assistant/source-book";
import { recallSourcesUseCase } from "@/app/domains/assistant/use-cases/recall-sources.use-case";
import { textsIn, unseenNames, unseenQuotes } from "@/app/domains/assistant/wording-check";
import { runToolUseCase, type ToolRepositories } from "@/app/domains/assistant/use-cases/run-tool.use-case";

/** Allers-retours avec le modèle pour une question : chacun est facturé. */
export const MAX_TURNS = 14;
/** Reprises demandées par la relecture : la première fait souvent chercher, la seconde corrige. */
export const MAX_REVISIONS = 2;

const LAST_CALL = "C'était la dernière recherche possible. Réponds maintenant avec ce que tu as trouvé, et dis ce qui manque.";
const REVISE = "Relecture automatique de ta réponse, avant de l'afficher. Corrige ces points, puis réécris la réponse entière, sans parler de cette relecture :";
/** Ces outils portent sur tous les documents, pas sur un échantillon. */
const MEASURES = ["compter", "chiffrer"];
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

/** Sans les prénoms, seul le contrôle des noms est perdu. */
async function readFirstNames(contents: IContentRepository): Promise<string[]> {
    const found = await fromRepository(() => contents.search("deputes", { ...EVERYTHING, fields: ["id", "firstName"] }));
    return isErr(found) ? [] : [...new Set(found.data.items.map(({ firstName }) => String(firstName ?? "")).filter(Boolean))];
}

/** Les nombres des réponses précédentes, sauf ceux que la relecture n'avait pas retrouvés. */
function numbersAnswered(history: ExchangeEntity[]): number[] {
    return history.flatMap(({ answer, unverified = [] }) => {
        const doubtful = numbersIn(unverified);
        return numbersIn(answer).filter((number) => !doubtful.includes(number));
    });
}

/** Le modèle demande des outils jusqu'à pouvoir répondre à la question. */
export async function askAssistantUseCase(
    model: IAssistantModelRepository,
    repositories: ToolRepositories,
    { question, history }: AssistantRequest,
    now: Date,
): Promise<Result<AssistantAnswerDTO, "DB_ERROR">> {
    const sources = createSourceBook(history.flatMap(({ answer }) => citedIds(answer)));
    const context = await recallSourcesUseCase(repositories.contents, sources, history);
    const recalled = sources.size();
    const usage: AssistantAnswerDTO["usage"] = { inputTokens: 0, outputTokens: 0, searches: 0, documents: 0, costEuros: 0 };
    const today = now.toISOString().slice(0, 10);
    // Reprendre un nombre de la conversation ou la date du jour n'est pas l'inventer.
    const known = [...numbersIn([today, question, history.map((exchange) => exchange.question)]), ...numbersAnswered(history)];
    /** Les textes d'où peuvent venir un nom ou une citation. */
    const seen = textsIn([question, context, history.flatMap((exchange) => [exchange.question, exchange.answer])]);
    const positionAsked = asksPosition(question);
    const session = model.open({
        instructions: assistantInstructions(today),
        context,
        tools: toolDefinitions(repositories.statistics.list()),
        question,
        history,
    });

    const finish = async (text: string): Promise<Result<AssistantAnswerDTO, "DB_ERROR">> => {
        const numbered = sources.number(text);
        const mentions = await readMentions(repositories.contents, numbered.text);
        return ok({ status: "answered", ...numbered, mentions, unverifiedNumbers: unverifiedNumbers(numbered.text, known), usage });
    };

    let answers: ToolAnswer[] = [];
    let measured = false;
    let crossed = false;
    let revisions = 0;
    const searchedGroups: string[] = [];
    /** La réponse relue, gardée si le modèle n'en donne pas une meilleure. */
    let draft: string | null = null;
    let remark: string | null = null;
    for (let round = 0; round < MAX_TURNS; round++) {
        const given = answers;
        const toRevise: string | null = remark;
        remark = null;
        const next: Result<ModelTurn, "DB_ERROR"> = await fromRepository((): Promise<ModelTurn> => (toRevise ? session.revise(toRevise) : session.next(given)));
        if (isErr(next)) return draft ? finish(draft) : next;
        const turn = next.data;
        usage.inputTokens += turn.usage.inputTokens;
        usage.outputTokens += turn.usage.outputTokens;
        // Un seul appel au prix inconnu, et le total l'est aussi.
        usage.costEuros = usage.costEuros === null || turn.usage.costEuros === null ? null : usage.costEuros + turn.usage.costEuros;

        if (turn.kind === "answer") {
            const unverified = unverifiedNumbers(sources.number(turn.text).text, known);
            const searched = usage.searches > 0;
            const wording = searched
                ? { unseenNames: unseenNames(turn.text, seen, await readFirstNames(repositories.contents)), unseenQuotes: unseenQuotes(turn.text, seen) }
                : { unseenNames: [], unseenQuotes: [] };
            const remarks = revisions < MAX_REVISIONS && round < MAX_TURNS - 1 ? reviewAnswer(turn.text, { unverified, measured, searched, ...wording, searchedGroups, recalled: context !== "", uncrossed: positionAsked && !crossed, positionAsked }) : [];
            if (!remarks.length) return finish(turn.text);
            draft = turn.text;
            revisions++;
            remark = [REVISE, ...remarks.map((line) => `- ${line}`)].join("\n");
            continue;
        }
        if (turn.kind === "stopped") {
            if (draft) return finish(draft);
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
            usage.documents = sources.size() - recalled;
            if (!result.data.failed && MEASURES.includes(call.name)) measured = true;
            if (!result.data.failed && call.name === "croiser") {
                crossed = true;
                searchedGroups.push(...[result.data.content.cherches ?? []].flat().map(String));
            }
            if (!result.data.failed && call.name === "chercher") searchedGroups.push(...[asInput(call.input).groupes ?? []].flat().map(String));
            // Une expression cherchée peut être citée, elle aussi.
            seen.push(...textsIn(call.input));
            if (!result.data.failed) {
                seen.push(...textsIn(result.data.content));
                for (const found of numbersIn(result.data.content)) known.push(found);
            }
            answers.push({ id: call.id, content: JSON.stringify({ ...result.data.content, ...lastCall }), failed: result.data.failed });
        }
    }
    if (draft) return finish(draft);
    return ok({ status: "incomplete", text: INCOMPLETE, memory: "", sources: [], figures: [], cards: [], mentions: NO_MENTIONS, unverifiedNumbers: [], usage });
}
