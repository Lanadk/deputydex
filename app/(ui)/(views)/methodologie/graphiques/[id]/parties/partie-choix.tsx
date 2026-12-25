import React from "react";
import { MobileDisclosureLib } from "@/app/(ui)/component-library/molecules/mobile-disclosure/mobile-disclosure-lib";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { Partie } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/parties/partie";

export function PartieChoix({ choix }: Readonly<{ choix: ExplicationGraphique["choix"] }>) {
    return (
        <Partie rang={3} titre="Pourquoi ces choix">
            <ul className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {choix.map((c) => (
                    <li key={c.question} className="flex flex-col gap-2 rounded-lg border border-main bg-surface-2 p-4">
                        {c.cle && (
                            <p className="flex flex-col">
                                <span className="text-3xl font-bold text-accent">{c.cle.valeur}</span>
                                <span className="text-xs text-subtitle-accent">{c.cle.legende}</span>
                            </p>
                        )}
                        <h3 className="text-sm font-semibold">{c.question}</h3>
                        <MobileDisclosureLib showLabel="Lire la réponse +" hideLabel="Masquer la réponse −">
                            <p className="text-sm">{c.reponse}</p>
                        </MobileDisclosureLib>
                    </li>
                ))}
            </ul>
        </Partie>
    );
}
