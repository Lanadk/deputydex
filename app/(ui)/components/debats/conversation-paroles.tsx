import React from "react";
import { ConversationLib } from "@/app/(ui)/component-library/molecules/conversation/conversation-lib";
import { personneProps } from "@/app/(ui)/components/debats/orateur";
import type { ParoleDTO } from "@/app/domains/debats/dto/debats.dto";

/** Des prises de parole en conversation : les députés à gauche, le Gouvernement à droite. */
export function ConversationParoles({ paroles, legende }: Readonly<{ paroles: ParoleDTO[]; legende?: string }>) {
    return (
        <ConversationLib
            caption={legende}
            messages={paroles.map((parole) => {
                const { name, ...personne } = personneProps({ nom: parole.orateur, photo: parole.photo, groupeCode: parole.groupeCode });
                return {
                    ...personne,
                    id: parole.id,
                    author: name,
                    // La fonction n'est imprimée en entier qu'à la première prise de parole.
                    authorKey: name.replace(/,.*$/, ""),
                    text: parole.texte,
                    outgoing: parole.gouvernement,
                };
            })}
        />
    );
}
