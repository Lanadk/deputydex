import React from "react";
import Link from "next/link";
import { cheminGraphique } from "@/app/(ui)/components/methodologie/lien-comprendre";
import { GRAPHIQUES_PRESENCE_DEPUTE } from "@/app/(ui)/components/methodologie/explications/presence-depute";
import { Bloc } from "@/app/(ui)/(views)/methodologie/bloc";

export function LienGraphiques() {
    return (
        <Bloc titre="Les graphiques, un par un" sousTitre="Ceux de l'onglet « Activité et présence » d'une fiche député">
            <ul className="grid gap-3 sm:grid-cols-2">
                {GRAPHIQUES_PRESENCE_DEPUTE.map((graphique) => (
                    <li key={graphique.id}>
                        <Link href={cheminGraphique(graphique.id)} prefetch={false} className="flex h-full flex-col gap-1 rounded-lg border border-main bg-surface-2 p-4 hover:bg-surface-3">
                            <span className="text-sm font-bold">{graphique.titre}</span>
                            <span className="text-sm text-subtitle-accent">{graphique.montre}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </Bloc>
    );
}
