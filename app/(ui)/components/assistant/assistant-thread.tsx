"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BareButtonLib } from "@/app/(ui)/component-library/atoms/bare-button/bare-button-lib";
import { ConversationLib, type ConversationMessage } from "@/app/(ui)/component-library/molecules/conversation/conversation-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { MessageComposerLib } from "@/app/(ui)/component-library/molecules/message-composer/message-composer-lib";
import { SpinnerLib } from "@/app/(ui)/component-library/molecules/spinner/spinner-lib";
import { AnswerText } from "@/app/(ui)/components/assistant/answer-text";
import type { AssistantConversation, Exchange } from "@/app/(ui)/components/assistant/use-assistant-conversation";
import { QUESTION_MAX_LENGTH } from "@/app/domains/assistant/filters/assistant-request.filters";

const SUGGESTIONS = [
    "Quel est le dernier scrutin sur le budget ?",
    "Qui a dit « saint glinglin » en séance ?",
    "Que disent les groupes sur le nucléaire ?",
];

function answerContent({ status, answer }: Exchange, onRetry: () => void) {
    if (answer) return <AnswerText text={answer.text} sources={answer.sources} />;
    if (status === "failed") return <ErrorStateLib message="L'assistant n'a pas pu répondre." onRetry={onRetry} />;
    return (
        <span className="assistant-pending">
            <SpinnerLib size={16} />
            Je cherche dans les données…
        </span>
    );
}

const toMessages = (exchange: Exchange, onRetry: () => void): ConversationMessage[] => [
    { id: `q${exchange.id}`, author: "Vous", text: exchange.question, outgoing: true },
    { id: `a${exchange.id}`, author: "Assistant", avatarName: "I A", text: exchange.answer?.text ?? "", content: answerContent(exchange, onRetry) },
];

export interface AssistantThreadProps {
    conversation: AssistantConversation;
    /** Ce que fait ce mode, tant que rien n'est demandé. */
    intro: string;
    resetLabel: string;
    /** Invite du champ une fois une première question posée. */
    nextPlaceholder: string;
}

/** Le fil d'un mode de l'assistant et sa zone de saisie. */
export function AssistantThread({ conversation, intro, resetLabel, nextPlaceholder }: Readonly<AssistantThreadProps>) {
    const { exchanges, pending, ask, retry, reset } = conversation;
    const [input, setInput] = useState("");
    const log = useRef<HTMLDivElement>(null);
    const started = exchanges.length > 0;

    useEffect(() => {
        // La dernière question en haut : une longue réponse se lit depuis son début.
        const questions = log.current?.querySelectorAll(".message-lib--outgoing");
        questions?.item(questions.length - 1)?.scrollIntoView?.({ behavior: "smooth", block: "start" });
    }, [exchanges]);

    const send = (question: string) => {
        setInput("");
        ask(question);
    };

    return (
        <>
            {!started && (
                <div className="assistant-page__intro">
                    <p>{intro}</p>
                    <div className="search-suggestions">
                        {SUGGESTIONS.map((suggestion) => (
                            <BareButtonLib key={suggestion} className="search-link" onClick={() => send(suggestion)}>{suggestion}</BareButtonLib>
                        ))}
                    </div>
                </div>
            )}
            <div ref={log} role="log" aria-label="Échanges" aria-busy={pending}>
                {started && (
                    <ConversationLib
                        hideHeader
                        linkAs={Link}
                        className="assistant-page__thread"
                        pageSize={Infinity}
                        messages={exchanges.flatMap((exchange) => toMessages(exchange, retry))}
                    />
                )}
            </div>
            {started && <BareButtonLib className="search-link assistant-page__reset" onClick={reset}>{resetLabel}</BareButtonLib>}
            <div className="assistant-page__composer">
                <MessageComposerLib
                    value={input}
                    onChange={setInput}
                    onSend={send}
                    ariaLabel="Votre question"
                    sendLabel="Envoyer la question"
                    placeholder={started ? nextPlaceholder : "Votre question…"}
                    maxLength={QUESTION_MAX_LENGTH}
                    busy={pending}
                />
                <p className="assistant-page__notice">Réponse écrite par une IA : elle peut se tromper, vérifiez les sources.</p>
            </div>
        </>
    );
}
