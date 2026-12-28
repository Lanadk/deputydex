import { useRef, useState } from "react";
import type { AssistantAnswerDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";
import { HISTORY_MAX_LENGTH } from "@/app/domains/assistant/filters/assistant-request.filters";
import { assistantGateway } from "@/app/(ui)/gateways/assistant/assistant.gateway";

export interface Exchange {
    id: number;
    question: string;
    status: "pending" | "done" | "failed";
    answer?: AssistantAnswerDTO;
}

export interface AssistantConversation {
    exchanges: Exchange[];
    pending: boolean;
    ask: (question: string) => void;
    retry: () => void;
    reset: () => void;
}

/**
 * Les échanges affichés, gardés le temps de la visite : l'API, elle, ne retient rien.
 * `followUp` : chaque question tient compte des précédentes ; sinon elle les remplace.
 */
export function useAssistantConversation({ followUp }: { followUp: boolean }): AssistantConversation {
    const [exchanges, setExchanges] = useState<Exchange[]>([]);
    const lastId = useRef(0);

    const send = async (question: string, previous: Exchange[]) => {
        const id = ++lastId.current;
        setExchanges([...previous, { id, question, status: "pending" }]);
        const history = previous
            .flatMap(({ question: asked, answer }) => (answer?.memory ? [{ question: asked, answer: answer.memory, unverified: answer.unverifiedNumbers }] : []))
            .slice(-HISTORY_MAX_LENGTH);
        // Une réponse arrivée après une remise à zéro ne trouve plus son échange : elle est ignorée.
        const settle = (change: Partial<Exchange>) =>
            setExchanges((current) => current.map((exchange) => (exchange.id === id ? { ...exchange, ...change } : exchange)));
        try {
            settle({ status: "done", answer: await assistantGateway.ask(question, history) });
        } catch {
            settle({ status: "failed" });
        }
    };

    const last = exchanges.at(-1);
    return {
        exchanges,
        pending: last?.status === "pending",
        ask: (question) => void send(question, followUp ? exchanges.filter(({ status }) => status !== "failed") : []),
        retry: () => {
            if (last) void send(last.question, exchanges.slice(0, -1));
        },
        reset: () => setExchanges([]),
    };
}
