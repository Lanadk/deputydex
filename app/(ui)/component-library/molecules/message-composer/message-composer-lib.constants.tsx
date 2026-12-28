"use client";

import React, { useState } from "react";
import { MessageComposerLib } from "@/app/(ui)/component-library/molecules/message-composer/message-composer-lib";

function ComposerDemo({ busy }: Readonly<{ busy?: boolean }>) {
    const [value, setValue] = useState(busy ? "Merci !" : "");
    return (
        <MessageComposerLib
            value={value}
            onChange={setValue}
            onSend={() => setValue("")}
            ariaLabel="Votre message"
            sendLabel="Envoyer"
            placeholder="Écrire à Alice…"
            busy={busy}
        />
    );
}

export const getMessageComposerSections = () => [
    {
        title: "Entrée envoie, Maj + Entrée va à la ligne",
        code: `<MessageComposerLib value={value} onChange={setValue} onSend={send} ariaLabel="Votre message" sendLabel="Envoyer" placeholder="Écrire à Alice…" />`,
        component: <ComposerDemo />,
    },
    {
        title: "Réponse en cours : l'envoi attend",
        code: `<MessageComposerLib busy value={value} onChange={setValue} onSend={send} ariaLabel="Votre message" sendLabel="Envoyer" />`,
        component: <ComposerDemo busy />,
    },
];
