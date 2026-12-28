export interface AssistantSourceDTO {
    /** Le numéro entre crochets dans la réponse. */
    ref: number;
    title: string;
    url: string | null;
}

export interface AssistantAnswerDTO {
    /** `incomplete` : l'assistant s'est arrêté sans pouvoir conclure. */
    status: "answered" | "refused" | "incomplete";
    text: string;
    /** La réponse avec les identifiants des documents, à renvoyer avec la question suivante ; vide sans réponse. */
    memory: string;
    /** Les seuls documents cités, dans l'ordre de la réponse. */
    sources: AssistantSourceDTO[];
    usage: { inputTokens: number; outputTokens: number; toolCalls: number };
}
