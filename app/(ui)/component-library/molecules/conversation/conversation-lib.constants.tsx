import React from "react";
import { ConversationLib } from "@/app/(ui)/component-library/molecules/conversation/conversation-lib";

const messages = [
    { id: "1", author: "Alice Martin", tag: "Support", tagColor: "var(--lana-chart-1)", text: "La commande 128 est-elle partie ?" },
    { id: "2", author: "Alice Martin", text: "Le client attend une réponse aujourd'hui." },
    { id: "3", author: "Bruno Petit", text: "Oui, elle a quitté l'entrepôt ce matin.", outgoing: true },
];

export const getConversationSections = () => [
    {
        title: "Reçus à gauche, envoyés à droite",
        code: `<ConversationLib caption="12 mars" messages={messages} />`,
        component: <ConversationLib caption="12 mars" messages={messages} />,
    },
    {
        title: "Un message mis en forme",
        code: `<ConversationLib hideHeader messages={[{ id: "1", author: "Alice Martin", text: "", content: <strong>Commande partie</strong> }]} />`,
        component: <ConversationLib hideHeader messages={[{ id: "1", author: "Alice Martin", text: "", content: <strong>Commande partie</strong> }]} />,
    },
];
