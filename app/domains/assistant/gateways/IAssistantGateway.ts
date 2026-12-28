import type { AssistantAnswerDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";
import type { ExchangeEntity } from "@/app/domains/assistant/entities/exchange.entity";

export interface IAssistantGateway {
    ask(question: string, history: ExchangeEntity[]): Promise<AssistantAnswerDTO>;
}
