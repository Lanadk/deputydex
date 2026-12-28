import "server-only";

import Anthropic from "@anthropic-ai/sdk";
import type { ModelTurn } from "@/app/domains/assistant/entities/model-turn.entity";
import { openExchangeLog } from "@/app/infrastructure/assistant/exchange-log";
import { costInEuros } from "@/app/infrastructure/assistant/claude-pricing";
import type { IAssistantModelRepository } from "@/app/domains/assistant/repositories/IAssistantModelRepository";

const DEFAULT_MODEL = "claude-haiku-5-5";
/** Réflexion comprise. */
const MAX_TOKENS = 8000;
const TIMEOUT_MS = 60_000;

function toTurn(message: Anthropic.Message, model: string): ModelTurn {
    const usage = {
        inputTokens:
            message.usage.input_tokens + (message.usage.cache_read_input_tokens ?? 0) + (message.usage.cache_creation_input_tokens ?? 0),
        outputTokens: message.usage.output_tokens,
        costEuros: costInEuros(model, message.usage),
    };
    if (message.stop_reason === "tool_use") {
        const calls = message.content.filter((block) => block.type === "tool_use");
        return { kind: "tools", calls: calls.map(({ id, name, input }) => ({ id, name, input })), usage };
    }
    if (message.stop_reason === "end_turn") {
        const text = message.content.map((block) => (block.type === "text" ? block.text : "")).join("");
        return { kind: "answer", text: text.trim(), usage };
    }
    if (message.stop_reason === "refusal") return { kind: "stopped", reason: "refusal", usage };
    return { kind: "stopped", reason: message.stop_reason === "max_tokens" ? "too-long" : "other", usage };
}

export const claudeAssistantModelRepository: IAssistantModelRepository = {
    open({ instructions, tools, question, history }) {
        const messages: Anthropic.MessageParam[] = [
            ...history.flatMap((exchange): Anthropic.MessageParam[] => [
                { role: "user", content: exchange.question },
                { role: "assistant", content: exchange.answer },
            ]),
            { role: "user", content: question },
        ];
        const model = process.env.ASSISTANT_MODEL || DEFAULT_MODEL;
        const saveLog = openExchangeLog(new Date());
        let client: Anthropic | undefined;
        return {
            async next(answers) {
                try {
                    client ??= new Anthropic({ timeout: TIMEOUT_MS });
                    if (answers.length) {
                        messages.push({
                            role: "user",
                            content: answers.map(({ id, content, failed }) => ({
                                type: "tool_result",
                                tool_use_id: id,
                                content,
                                is_error: failed,
                            })),
                        });
                    }
                    const request: Anthropic.MessageCreateParamsNonStreaming = {
                        model,
                        max_tokens: MAX_TOKENS,
                        output_config: { effort: "medium" },
                        // Consignes et outils ne changent pas d'un tour à l'autre : relus à prix réduit.
                        cache_control: { type: "ephemeral" },
                        system: instructions,
                        tools: tools.map(({ name, description, parameters }) => ({ name, description, input_schema: parameters })),
                        messages,
                    };
                    await saveLog(request);
                    const message = await client.messages.create(request);
                    // Rendu tel quel au tour suivant, réflexion comprise : l'API refuse un échange modifié.
                    messages.push({ role: "assistant", content: message.content });
                    await saveLog(request);
                    return toTurn(message, model);
                } catch (error) {
                    throw new Error("The assistant model did not answer", { cause: error });
                }
            },
        };
    },
};
