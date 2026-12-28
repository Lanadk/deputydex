import type { ModelTurn, ToolAnswer, ToolDefinition } from "@/app/domains/assistant/entities/model-turn.entity";

export interface IAssistantModelRepository {
    /** Ouvre l'échange d'une question. Rien n'en est gardé ensuite. */
    open(setup: { instructions: string; tools: ToolDefinition[]; question: string }): IModelSession;
}

export interface IModelSession {
    /** Le tour suivant, avec les réponses aux outils demandés au tour précédent. */
    next(answers: ToolAnswer[]): Promise<ModelTurn>;
}
