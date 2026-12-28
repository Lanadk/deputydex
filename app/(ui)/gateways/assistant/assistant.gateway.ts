import type { AssistantAnswerDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";
import type { IAssistantGateway } from "@/app/domains/assistant/gateways/IAssistantGateway";
import { postJson } from "@/app/(ui)/_shared/http/post-json";

export const assistantGateway: IAssistantGateway = {
    ask: (question, history) =>
        postJson<AssistantAnswerDTO>("/api/assistant", { question, history }, { errorMessage: "Failed to ask the assistant" }),
};
