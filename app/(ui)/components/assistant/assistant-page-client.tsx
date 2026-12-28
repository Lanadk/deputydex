"use client";

import { useEffect, useRef, useState } from "react";
import { TabsLib, tabPanelProps } from "@/app/(ui)/component-library/molecules/tabs/tabs-lib";
import { AssistantThread } from "@/app/(ui)/components/assistant/assistant-thread";
import { ASSISTANT_NAME, ASSISTANT_SHORT_NAME } from "@/app/_shared/assistant/assistant-name";
import { useAssistantConversation } from "@/app/(ui)/components/assistant/use-assistant-conversation";

const MODES = [
    { id: "question", label: "Question seule" },
    { id: "conversation", label: "Conversation" },
];

/** `initialQuestion` : posée dès l'arrivée, depuis la recherche. */
export default function AssistantPageClient({ initialQuestion }: Readonly<{ initialQuestion?: string }>) {
    const [mode, setMode] = useState("question");
    // Un fil par mode : passer de l'un à l'autre n'efface rien.
    const conversation = useAssistantConversation({ followUp: true });
    const single = useAssistantConversation({ followUp: false });
    const asked = useRef(false);
    const { ask } = single;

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
                <div>
                    <h1>{ASSISTANT_NAME}</h1>
                    <p className="assistant-page__role">L&apos;assistante IA de Députédex</p>
                </div>
                <TabsLib tabs={MODES} activeId={mode} onChange={setMode} ariaLabel="Mode de l'assistante" idPrefix="assistant" variant="segmented" />
            </header>
            <div {...tabPanelProps("assistant", mode)} className="assistant-page__panel">
                {mode === "question" ? (
                    <AssistantThread
                        key="question"
                        conversation={single}
                        intro="Une question, une réponse. Chaque question est traitée seule, sans tenir compte de la précédente."
                        resetLabel="Effacer"
                        nextPlaceholder="Une autre question…"
                        showStatistics
                    />
                ) : (
                    <AssistantThread
                        key="conversation"
                        conversation={conversation}
                        intro={`Posez une question sur l'Assemblée nationale, puis précisez-la : ${ASSISTANT_SHORT_NAME} se souvient des échanges précédents.`}
                        resetLabel="Nouvelle conversation"
                        nextPlaceholder="Continuer la conversation…"
                    />
                )}
            </div>
        </div>
    );
}
