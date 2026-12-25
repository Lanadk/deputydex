import React from "react";
import { Suspense } from "react";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { FigureGraphique } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/figure-graphique";
import { Partie } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/parties/partie";

export function PartieGraphique({ graphique }: Readonly<{ graphique: ExplicationGraphique }>) {
    return (
        <Partie rang={0}>
            <Suspense fallback={null}>
                <FigureGraphique id={graphique.id} />
            </Suspense>
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                {graphique.elements.map((e) => (
                    <div key={e.nom} className="border-l-2 border-accent pl-3">
                        <dt className="font-semibold">{e.nom}</dt>
                        <dd className="text-subtitle-accent">{e.definition}</dd>
                    </div>
                ))}
            </dl>
        </Partie>
    );
}
