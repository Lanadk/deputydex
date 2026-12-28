"use client";

import React, { Fragment, useState } from "react";
import { AvatarLib } from "@/app/(ui)/component-library/atoms/badge-avatar/avatar-picture-lib";
import { BareButtonLib } from "@/app/(ui)/component-library/atoms/bare-button/bare-button-lib";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { useDepasseLignes } from "@/app/(ui)/component-library/_core/hooks/use-depasse-lignes";
import { splitMatches } from "@/app/(ui)/component-library/_core/utils/split-matches";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export interface ConversationMessage {
    id: string;
    author: string;
    /** Identifie la personne quand `author` change d'un message à l'autre ; `author` par défaut. */
    authorKey?: string;
    /** Nom dont tirer les initiales ; `author` par défaut. */
    avatarName?: string;
    avatarSrc?: string | null;
    /** Page de l'auteur, sur son nom. */
    href?: string;
    tag?: string | null;
    tagColor?: string;
    text: string;
    /** Affiché à la place de `text`, toujours déplié : mise en forme, chargement, erreur. */
    content?: React.ReactNode;
    /** `text` découpé, pour présenter certains passages en retrait (`aside`). */
    segments?: { text: string; aside: boolean }[];
    /** Partie de l'échange : un intertitre annonce chaque changement. */
    section?: string | null;
    /** Bulle colorée à droite, comme un message envoyé. */
    outgoing?: boolean;
}

export interface ConversationLibProps {
    messages: ConversationMessage[];
    /** Ligne centrée en tête du fil (une date). */
    caption?: string;
    /** Messages affichés d'un coup. */
    pageSize?: number;
    /** Mot cherché : surligné ; tout le fil est alors affiché et déplié. */
    highlight?: string;
    /** Sans les portraits des participants en tête. */
    hideHeader?: boolean;
    /** Composant de lien de l'application ; `<a>` par défaut. */
    linkAs?: React.ElementType;
    className?: string;
}

/** Lignes d'un message replié (voir `.message-lib__text--clamped`). */
const LIGNES_REPLIEES = 6;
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

function Highlighted({ text, query }: Readonly<{ text: string; query: string }>) {
    return splitMatches(text, query).map((part, i) => (part.match
        ? <mark key={i} className="message-lib__mark">{part.text}</mark>
        : <Fragment key={i}>{part.text}</Fragment>));
}

type BubbleProps = Readonly<{
    message: ConversationMessage; first: boolean; last: boolean; linkAs: React.ElementType; highlight: string;
}>;

function Bubble({ message, first, last, linkAs: Lien, highlight }: BubbleProps) {
    const labels = useLanaLabels().conversation;
    // null : pas encore choisi, le message est ouvert le temps d'une recherche.
    const [choice, setChoice] = useState<{ highlight: string; open: boolean } | null>(null);
    const open = choice?.highlight === highlight ? choice.open : highlight.trim() !== "";
    const [texte, long] = useDepasseLignes(LIGNES_REPLIEES);

    return (
        <li className={cn("message-lib", message.outgoing && "message-lib--outgoing", last && "message-lib--last")}>
            <span className="message-lib__avatar">{last && <Avatar message={message} />}</span>
            <div className="message-lib__column">
                {first && (
                    <span className="message-lib__author">
                        <span className="message-lib__author-avatar"><Avatar message={message} /></span>
                        {message.href
                            ? <Lien href={message.href} className="message-lib__link">{message.author}</Lien>
                            : message.author}
                        {message.tag && (
                            <span className="person-lib__tag" style={{ "--person-tag-color": message.tagColor } as React.CSSProperties}>
                                {message.tag}
                            </span>
                        )}
                    </span>
                )}
                <div className="message-lib__bubble">
                    {message.content !== undefined && <div className="message-lib__text message-lib__content">{message.content}</div>}
                    {message.content === undefined && <p ref={texte} data-match-folded={long && !open ? "" : undefined} className={cn("message-lib__text", !open && "message-lib__text--clamped")}>
                        {(message.segments ?? [{ text: message.text, aside: false }]).map((s, i) => (
                            <span key={i} className={s.aside ? "message-lib__aside" : undefined}>
                                <Highlighted text={s.text} query={highlight} />
                            </span>
                        ))}
                    </p>}
                    {long && (
                        <BareButtonLib className="message-lib__more" aria-expanded={open} onClick={() => setChoice({ highlight, open: !open })}>
                            {open ? labels.readLess : labels.readMore}
                        </BareButtonLib>
                    )}
                </div>
            </div>
        </li>
    );
}

/** Un échange présenté comme une messagerie : reçus à gauche, envoyés à droite. */
export function ConversationLib({
    messages, caption, pageSize = 20, hideHeader = false, highlight = "", linkAs = "a", className,
}: Readonly<ConversationLibProps>) {
    const labels = useLanaLabels().conversation;
    const [visible, setVisible] = useState(pageSize);
    // Un passage surligné ne doit pas rester caché derrière « Afficher la suite ».
    const shown = highlight.trim() ? messages.length : visible;
    const remaining = messages.length - shown;
    const participants = [...new Map(messages.map((m) => [keyOf(m), m])).values()];
    const follows = (a: ConversationMessage, b: ConversationMessage | undefined) =>
        b !== undefined && keyOf(a) === keyOf(b) && a.section === b.section;

    return (
        <div className={cn("conversation-lib", hideHeader && "conversation-lib--bare", className)}>
            {!hideHeader && (
                <div className="conversation-lib__header">
                    <span className="conversation-lib__avatars">
                        {participants.slice(0, HEADER_AVATARS).map((m) => <Avatar key={m.id} message={m} />)}
                    </span>
                    <span>{labels.participants(participants.length)}</span>
                </div>
            )}
            {caption && <p className="conversation-lib__caption">{caption}</p>}
            <ol className="conversation-lib__thread">
                {messages.slice(0, shown).map((message, i) => (
                    <Fragment key={message.id}>
                        {message.section && message.section !== messages[i - 1]?.section && (
                            <li className="conversation-lib__section"><h2>{message.section}</h2></li>
                        )}
                        <Bubble
                            message={message}
                            first={!follows(message, messages[i - 1])}
                            last={!follows(message, messages[i + 1])}
                            linkAs={linkAs}
                            highlight={highlight}
                        />
                    </Fragment>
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
