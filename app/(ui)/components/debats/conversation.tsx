"use client";

import React, { useState } from "react";
import { PhotoDepute } from "@/app/(ui)/components/deputes/photo-depute";
import { getCanonicalGroupTheme, getGroupFullLabel } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import type { ParoleDTO } from "@/app/domains/debats/dto/debats.dto";

/** Messages affichés d'un coup. */
const PAQUET = 20;
/** Longueur à partir de laquelle un message est replié. */
const TEXTE_LONG = 420;
/** Portraits montrés en tête de conversation. */
const PORTRAITS = 5;

/** Le nom sans la fonction, imprimée en entier à la première prise de parole seulement. */
const personne = (parole: ParoleDTO) => parole.orateur.replace(/,.*$/, "");

function Portrait({ parole }: Readonly<{ parole: ParoleDTO }>) {
    return (
        <span className="orateur__portrait">
            <PhotoDepute src={parole.photo} nom={parole.orateur.replace(/^(M\.|Mme) |,.*$/g, "")} alt="" />
        </span>
    );
}

function Message({ parole, debut, fin }: Readonly<{ parole: ParoleDTO; debut: boolean; fin: boolean }>) {
    const [ouvert, setOuvert] = useState(false);
    const long = parole.texte.length > TEXTE_LONG;
    const couleur = parole.groupeCode ? getCanonicalGroupTheme(parole.groupeCode).chart : undefined;

    return (
        <li className={`message${parole.gouvernement ? " message--envoye" : ""}${fin ? " message--fin" : ""}`}>
            <span className="message__portrait">{fin && <Portrait parole={parole} />}</span>
            <div className="message__colonne">
                {debut && (
                    <span className="message__nom">
                        {parole.orateur}
                        {parole.groupeCode && (
                            <span className="orateur__groupe" style={{ "--groupe-color": couleur } as React.CSSProperties}>
                                {getGroupFullLabel(parole.groupeCode)}
                            </span>
                        )}
                    </span>
                )}
                <div className="message__bulle">
                    <p className={long && !ouvert ? "message__texte message__texte--replie" : "message__texte"}>{parole.texte}</p>
                    {long && (
                        <button type="button" className="message__plus" aria-expanded={ouvert} onClick={() => setOuvert(!ouvert)}>
                            {ouvert ? "Réduire" : "Lire la suite"}
                        </button>
                    )}
                </div>
            </div>
        </li>
    );
}

/** Des prises de parole présentées comme une messagerie : les députés à gauche, le Gouvernement à droite. */
export function Conversation({ paroles, legende }: Readonly<{ paroles: ParoleDTO[]; legende?: string }>) {
    const [visibles, setVisibles] = useState(PAQUET);
    const restants = paroles.length - visibles;
    const participants = [...new Map(paroles.map((p) => [personne(p), p])).values()];

    return (
        <div className="conversation">
            <div className="conversation__entete">
                <span className="orateur-pile">
                    {participants.slice(0, PORTRAITS).map((p) => <Portrait key={p.id} parole={p} />)}
                </span>
                <span>{participants.length} participant{participants.length > 1 ? "s" : ""}</span>
            </div>
            {legende && <p className="conversation__legende">{legende}</p>}
            <ol className="conversation__fil">
                {paroles.slice(0, visibles).map((parole, i) => (
                    <Message
                        key={parole.id}
                        parole={parole}
                        debut={i === 0 || personne(paroles[i - 1] ?? parole) !== personne(parole)}
                        fin={i === paroles.length - 1 || personne(paroles[i + 1] ?? parole) !== personne(parole)}
                    />
                ))}
            </ol>
            {restants > 0 && (
                <button type="button" className="conversation__suite" onClick={() => setVisibles(visibles + PAQUET)}>
                    Afficher la suite ({restants})
                </button>
            )}
        </div>
    );
}
