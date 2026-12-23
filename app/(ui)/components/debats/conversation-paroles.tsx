"use client";

import React from "react";
import Link from "next/link";
import { ConversationLib } from "@/app/(ui)/component-library/molecules/conversation/conversation-lib";
import { personneProps } from "@/app/(ui)/components/debats/orateur";
import { decouperDidascalies } from "@/app/domains/debats/didascalies";
import type { ParoleDTO } from "@/app/domains/debats/dto/debats.dto";

/** Le nom sans civilité (« M. le ministre » la garde : il n'y a pas de nom derrière). */
export const nomSansCivilite = (orateur: string) =>
    orateur.replace(/^(M\.|Mme) (?!l[ea] )/, "").replace(/\s*\([^()]{1,20}\)(?=,|$)/, "");

/** Des prises de parole en conversation : les députés à gauche, le Gouvernement à droite. */
export function ConversationParoles({ paroles, legende, sansEntete, recherche }: Readonly<{
    paroles: ParoleDTO[];
    legende?: string;
    sansEntete?: boolean;
    /** Mot à surligner. */
    recherche?: string;
}>) {
    return (
        <ConversationLib
            linkAs={Link}
            caption={legende}
            hideHeader={sansEntete}
            highlight={recherche}
            messages={paroles.map((parole) => {
                const { name, ...personne } = personneProps({
                    nom: nomSansCivilite(parole.orateur), photo: parole.photo, groupeCode: parole.groupeCode,
                });
                return {
                    ...personne,
                    id: parole.id,
                    author: name,
                    // La fonction n'est imprimée en entier qu'à la première prise de parole.
                    authorKey: name.replace(/,.*$/, ""),
                    // Seul un député (il a un groupe) a une fiche.
                    href: parole.acteurUid && parole.groupeCode ? `/deputes/${parole.acteurUid}` : undefined,
                    text: parole.texte,
                    segments: decouperDidascalies(parole.texte),
                    section: parole.rubrique,
                    outgoing: parole.gouvernement,
                };
            })}
        />
    );
}
