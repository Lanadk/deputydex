import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type Anthropic from "@anthropic-ai/sdk";

const FOLDER = ".assistant-logs";

const json = (value: unknown) => `\`\`\`json\n${JSON.stringify(value, null, 2)}\n\`\`\``;

/** Un résultat d'outil est du JSON écrit en texte. */
function readableResult(content: unknown): string {
    if (typeof content !== "string") return json(content);
    try {
        return json(JSON.parse(content));
    } catch {
        return content;
    }
}

function describeBlock(block: Anthropic.ContentBlockParam): string {
    switch (block.type) {
        case "text":
            return block.text;
        case "thinking":
            return block.thinking ? `_Réflexion_ : ${block.thinking}` : "_Réflexion : son contenu n'est pas fourni par l'API._";
        case "tool_use":
            return `**Demande l'outil « ${block.name} »**\n\n${json(block.input)}`;
        case "tool_result":
            return `**Résultat${block.is_error ? " (refusé)" : ""}**\n\n${readableResult(block.content)}`;
        default:
            return json(block);
    }
}

function describeMessage({ role, content }: Anthropic.MessageParam, index: number): string {
    const blocks = typeof content === "string" ? [content] : content.map(describeBlock);
    return `### ${index + 1}. ${role === "assistant" ? "Le modèle" : "Envoyé au modèle"}\n\n${blocks.join("\n\n")}`;
}

/** Tout ce que reçoit le modèle, puis ses réponses, dans l'ordre. */
export function exchangeToMarkdown({ system, tools, messages, ...settings }: Anthropic.MessageCreateParamsNonStreaming): string {
    return [
        "# Échange avec le modèle",
        "## Réglages",
        json(settings),
        "## Consignes",
        typeof system === "string" ? system : (system ?? []).map(({ text }) => text).join("\n\n"),
        "## Messages",
        ...messages.map(describeMessage),
        "## Outils proposés",
        json(tools),
        "",
    ].join("\n\n");
}

/** En développement, garde chaque question dans un fichier de `.assistant-logs`, réécrit à chaque étape. */
export function openExchangeLog(start: Date): (request: Anthropic.MessageCreateParamsNonStreaming) => Promise<void> {
    if (process.env.NODE_ENV !== "development") return async () => undefined;
    const folder = path.join(process.cwd(), FOLDER);
    const file = path.join(folder, `${start.toISOString().replace(/[:.]/g, "-")}.md`);
    return async (request) => {
        try {
            await mkdir(folder, { recursive: true });
            await writeFile(file, exchangeToMarkdown(request), "utf8");
        } catch (error) {
            // Un journal impossible à écrire ne prive pas de réponse.
            console.error("Failed to write the assistant log", error);
        }
    };
}
