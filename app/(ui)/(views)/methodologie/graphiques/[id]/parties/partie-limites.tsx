import React from "react";
import { Partie } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/parties/partie";

export function PartieLimites({ limites }: Readonly<{ limites: string[] }>) {
    return (
        <Partie rang={4} titre="Ce que le graphique ne dit pas">
            <ul className="grid gap-4 sm:grid-cols-3">
                {limites.map((limite) => (
                    <li key={limite} className="rounded-lg border-t-4 border-accent bg-surface-2 p-4 text-sm">{limite}</li>
                ))}
            </ul>
        </Partie>
    );
}
