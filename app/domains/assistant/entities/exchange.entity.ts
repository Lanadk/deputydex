/** Une question déjà posée dans la conversation, et ce qui y a été répondu. */
export interface ExchangeEntity {
    question: string;
    answer: string;
    /** Les nombres de la réponse signalés « à vérifier », tels qu'écrits. */
    unverified?: string[];
}
