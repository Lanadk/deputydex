"use client";

import React, { useState } from "react";
import { AvatarLib } from "@/app/(ui)/component-library/atoms/badge-avatar/avatar-picture-lib";
import { BareButtonLib } from "@/app/(ui)/component-library/atoms/bare-button/bare-button-lib";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export interface ConversationMessage {
    id: string;
    author: string;
    /** Identifie la personne quand `author` change d'un message à l'autre ; `author` par défaut. */
    authorKey?: string;
    /** Nom dont tirer les initiales ; `author` par défaut. */
    avatarName?: string;
    avatarSrc?: string | null;
    tag?: string | null;
    tagColor?: string;
    text: string;
    /** Bulle colorée à droite, comme un message envoyé. */
    outgoing?: boolean;
}

export interface ConversationLibProps {
    messages: ConversationMessage[];
    /** Ligne centrée en tête du fil (une date). */
    caption?: string;
    /** Messages affichés d'un coup. */
    pageSize?: number;
    className?: string;
}

/** Longueur à partir de laquelle un message est replié. */
const LONG_TEXT = 420;
/** Portraits montrés en tête. */
const HEADER_AVATARS = 5;

const keyOf = (message: ConversationMessage) => message.authorKey ?? message.author;

function Avatar({ message }: Readonly<{ message: ConversationMessage }>) {
    return (
        // Décoratif : le nom est écrit à côté.
        <span aria-hidden="true">
            <AvatarLib src={message.avatarSrc ?? undefined} name={message.avatarName ?? message.author} size="small" />
        </span>
    );
}

function Bubble({ message, first, last }: Readonly<{ message: ConversationMessage; first: boolean; last: boolean }>) {
    const labels = useLanaLabels().conversation;
    const [open, setOpen] = useState(false);
    const long = message.text.length > LONG_TEXT;

    return (
        <li className={cn("message-lib", message.outgoing && "message-lib--outgoing", last && "message-lib--last")}>
            <span className="message-lib__avatar">{last && <Avatar message={message} />}</span>
            <div className="message-lib__column">
                {first && (
                    <span className="message-lib__author">
                        {message.author}
                        {message.tag && (
                            <span className="person-lib__tag" style={{ "--person-tag-color": message.tagColor } as React.CSSProperties}>
                                {message.tag}
                            </span>
                        )}
                    </span>
                )}
                <div className="message-lib__bubble">
                    <p className={cn("message-lib__text", long && !open && "message-lib__text--clamped")}>{message.text}</p>
                    {long && (
                        <BareButtonLib className="message-lib__more" aria-expanded={open} onClick={() => setOpen(!open)}>
                            {open ? labels.readLess : labels.readMore}
                        </BareButtonLib>
                    )}
                </div>
            </div>
        </li>
    );
}

/** Un échange présenté comme une messagerie : reçus à gauche, envoyés à droite. */
export function ConversationLib({ messages, caption, pageSize = 20, className }: Readonly<ConversationLibProps>) {
    const labels = useLanaLabels().conversation;
    const [visible, setVisible] = useState(pageSize);
    const remaining = messages.length - visible;
    const participants = [...new Map(messages.map((m) => [keyOf(m), m])).values()];
    const sameAuthor = (a: ConversationMessage, b: ConversationMessage | undefined) => b !== undefined && keyOf(a) === keyOf(b);

    return (
        <div className={cn("conversation-lib", className)}>
            <div className="conversation-lib__header">
                <span className="conversation-lib__avatars">
                    {participants.slice(0, HEADER_AVATARS).map((m) => <Avatar key={m.id} message={m} />)}
                </span>
                <span>{labels.participants(participants.length)}</span>
            </div>
            {caption && <p className="conversation-lib__caption">{caption}</p>}
            <ol className="conversation-lib__thread">
                {messages.slice(0, visible).map((message, i) => (
                    <Bubble
                        key={message.id}
                        message={message}
                        first={!sameAuthor(message, messages[i - 1])}
                        last={!sameAuthor(message, messages[i + 1])}
                    />
                ))}
            </ol>
            {remaining > 0 && (
                <BareButtonLib className="conversation-lib__next" onClick={() => setVisible(visible + pageSize)}>
                    {labels.showMore(remaining)}
                </BareButtonLib>
            )}
        </div>
    );
}
