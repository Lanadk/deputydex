"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { useNotifications } from "@/app/(ui)/component-library/molecules/notification/notification-lib";

export function CopierBouton({ texte }: Readonly<{ texte: string }>) {
    const [copie, setCopie] = useState<string | null>(null);
    const { notify } = useNotifications();
    const fait = copie === texte;

    const copier = async () => {
        try {
            await navigator.clipboard.writeText(texte);
            setCopie(texte);
        } catch {
            notify({ message: "Copie impossible : sélectionnez la phrase à la main.", variant: "error" });
        }
    };

    return <ButtonLib icon={fait ? Check : Copy} text={fait ? "Copié" : "Copier"} size="small" variant="tertiary" onClick={copier} />;
}
