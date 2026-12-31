"use client";

import React from "react";
import Link from "next/link";
import { ConversationLib } from "lana-ui";
import { personneProps } from "@/app/(ui)/components/debats/orateur";
import { withLegislature } from "@/app/_shared/legislature/legislature-link";
import { nomOrateur, nomSansCivilite } from "@/app/domains/debats/orateur-nom";
import { decouperDidascalies } from "@/app/domains/debats/didascalies";
import type { ParoleDTO } from "@/app/contracts/api.types";

/** Des prises de parole en conversation : les députés à gauche, le Gouvernement à droite. */
export function ConversationParoles({ paroles, legende, sansEntete, recherche, legislature }: Readonly<{
    paroles: ParoleDTO[];
    legende?: string;
    sansEntete?: boolean;
    /** Mot à surligner. */
    recherche?: string;
    /** Celle des débats : la fiche d'un député s'ouvre dessus. Sans elle, celle du sélecteur. */
    legislature?: number;
}>) {
    return (
        <ConversationLib
            linkAs={Link}
            caption={legende}
            hideHeader={sansEntete}
            highlight={recherche}
            messages={paroles.map((parole) => {
                const fiche = `/deputes/${parole.acteurUid}`;
                const { name, ...personne } = personneProps({
                    nom: nomSansCivilite(parole.orateur), photo: parole.photo, groupeCode: parole.groupeCode,
                });
                return {
                    ...personne,
                    id: parole.id,
                    author: name,
                    // La fonction n'est imprimée en entier qu'à la première prise de parole.
                    authorKey: nomOrateur(parole.orateur),
                    // Seul un député (il a un groupe) a une fiche.
                    href: parole.acteurUid && parole.groupeCode ? (legislature ? withLegislature(fiche, legislature) : fiche) : undefined,
                    text: parole.texte,
                    segments: decouperDidascalies(parole.texte),
                    section: parole.rubrique,
                    outgoing: parole.gouvernement,
                };
            })}
        />
    );
}
