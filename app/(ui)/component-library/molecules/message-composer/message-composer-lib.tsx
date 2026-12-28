"use client";

import React, { type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp } from "lucide-react";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export interface MessageComposerLibProps {
    value: string;
    onChange: (value: string) => void;
    /** Reçoit le message sans ses espaces de début et de fin ; jamais appelé s'il est vide. */
    onSend: (message: string) => void;
    ariaLabel: string;
    sendLabel: string;
    placeholder?: string;
    maxLength?: number;
    /** On peut continuer à écrire, pas envoyer (réponse en cours). */
    busy?: boolean;
    className?: string;
}

/** Zone de saisie d'une messagerie : Entrée envoie, Maj + Entrée va à la ligne. */
export function MessageComposerLib({
    value, onChange, onSend, ariaLabel, sendLabel, placeholder, maxLength, busy = false, className,
}: Readonly<MessageComposerLibProps>) {
    const message = value.trim();
    const canSend = message !== "" && !busy;
    const send = () => {
        if (canSend) onSend(message);
    };
    const onSubmit = (event: FormEvent) => {
        event.preventDefault();
        send();
    };
    const onKeyDown = (event: KeyboardEvent) => {
        // Pendant la composition d'un caractère (accents, japonais), Entrée le valide.
        if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
        event.preventDefault();
        send();
    };
    return (
        <form className={cn("message-composer-lib", className)} onSubmit={onSubmit}>
            <textarea
                className="message-composer-lib__field"
                rows={1}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onKeyDown={onKeyDown}
                aria-label={ariaLabel}
                placeholder={placeholder}
                maxLength={maxLength}
            />
            <ButtonLib type="submit" icon={ArrowUp} ariaLabel={sendLabel} disabled={!canSend} className="message-composer-lib__send" />
        </form>
    );
}
