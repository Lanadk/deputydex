"use client";

import { useEffect, useRef, useState } from "react";
import { TabsLib, tabPanelProps } from "@/app/(ui)/component-library/molecules/tabs/tabs-lib";
import { AssistantThread } from "@/app/(ui)/components/assistant/assistant-thread";
import { useAssistantConversation } from "@/app/(ui)/components/assistant/use-assistant-conversation";

const MODES = [
    { id: "conversation", label: "Conversation" },
    { id: "question", label: "Question seule" },
];

/** `initialQuestion` : posée dès l'arrivée, depuis la recherche. */
export default function AssistantPageClient({ initialQuestion }: Readonly<{ initialQuestion?: string }>) {
    const [mode, setMode] = useState("conversation");
    // Un fil par mode : passer de l'un à l'autre n'efface rien.
    const conversation = useAssistantConversation({ followUp: true });
    const single = useAssistantConversation({ followUp: false });
    const asked = useRef(false);
    const { ask } = conversation;

    useEffect(() => {
        if (!initialQuestion || asked.current) return;
        asked.current = true;
        // Hors de l'adresse : recharger la page reposerait la question, et chacune est facturée.
        window.history.replaceState(null, "", window.location.pathname);
        ask(initialQuestion);
    }, [initialQuestion, ask]);

    return (
        <div className="assistant-page">
            <header className="assistant-page__header">
                <h1>Assistant IA</h1>
                <TabsLib tabs={MODES} activeId={mode} onChange={setMode} ariaLabel="Mode de l'assistant" idPrefix="assistant" variant="segmented" />
            </header>
            <div {...tabPanelProps("assistant", mode)} className="assistant-page__panel">
                {mode === "question" ? (
                    <AssistantThread
                        key="question"
                        conversation={single}
                        intro="Une question, une réponse. Chaque question est traitée seule, sans tenir compte de la précédente."
                        resetLabel="Effacer"
                        nextPlaceholder="Une autre question…"
                    />
                ) : (
                    <AssistantThread
                        key="conversation"
                        conversation={conversation}
                        intro="Posez une question sur l'Assemblée nationale, puis précisez-la : l'assistant se souvient des échanges précédents."
                        resetLabel="Nouvelle conversation"
                        nextPlaceholder="Continuer la conversation…"
                    />
                )}
            </div>
        </div>
    );
}
