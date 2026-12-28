export interface ToolDefinition {
    name: string;
    description: string;
    /** Schéma JSON des paramètres. */
    parameters: { type: "object"; properties: Record<string, unknown>; required: string[] };
}

export interface ToolCall {
    id: string;
    name: string;
    input: unknown;
}

export interface ToolAnswer {
    id: string;
    content: string;
    failed: boolean;
}

export interface ModelUsage {
    inputTokens: number;
    outputTokens: number;
    /** Prix estimé ; `null` : tarif du modèle inconnu. */
    costEuros: number | null;
}

/** Ce que le modèle fait à son tour : demander des outils, répondre, ou s'arrêter sans réponse. */
export type ModelTurn = { usage: ModelUsage } & (
    | { kind: "tools"; calls: ToolCall[] }
    | { kind: "answer"; text: string }
    | { kind: "stopped"; reason: "refusal" | "too-long" | "other" }
);
