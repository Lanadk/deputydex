import type { ExchangeEntity } from "@/app/domains/assistant/entities/exchange.entity";
import type { ModelTurn, ToolAnswer, ToolDefinition } from "@/app/domains/assistant/entities/model-turn.entity";

export interface IAssistantModelRepository {
    /** Ouvre l'échange d'une question, à la suite de `history`. Rien n'en est gardé ensuite. */
    open(setup: { instructions: string; tools: ToolDefinition[]; question: string; history: ExchangeEntity[] }): IModelSession;
}

export interface IModelSession {
    /** Le tour suivant, avec les réponses aux outils demandés au tour précédent. */
    next(answers: ToolAnswer[]): Promise<ModelTurn>;
    /** Fait reprendre au modèle la réponse qu'il vient de donner. */
    revise(remark: string): Promise<ModelTurn>;
}
