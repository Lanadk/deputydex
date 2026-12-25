import React from "react";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { Partie } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/parties/partie";

export function PartieChoix({ choix }: Readonly<{ choix: ExplicationGraphique["choix"] }>) {
    return (
        <Partie rang={3} titre="Pourquoi ces choix">
            <ul className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {choix.map((c) => (
                    <li key={c.question} className="rounded-lg border border-main bg-surface-2">
                        <details className="group p-4">
                            <summary className="flex cursor-pointer list-none flex-col gap-2">
                                {c.cle && (
                                    <span className="flex flex-col">
                                        <span className="text-3xl font-bold text-accent">{c.cle.valeur}</span>
                                        <span className="text-xs text-subtitle-accent">{c.cle.legende}</span>
                                    </span>
                                )}
                                <span className="text-sm font-semibold">{c.question}</span>
                                <span aria-hidden="true" className="text-xs text-accent group-open:hidden">Lire la réponse +</span>
                            </summary>
                            <p className="mt-2 text-sm">{c.reponse}</p>
                        </details>
                    </li>
                ))}
            </ul>
        </Partie>
    );
}
