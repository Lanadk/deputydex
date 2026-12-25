import React from "react";
import { PARTIES } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/navigation-graphique";

export function Partie({ rang, titre, children }: Readonly<{ rang: number; titre?: string; children: React.ReactNode }>) {
    const partie = PARTIES[rang]!;
    return (
        <section id={partie.id} aria-labelledby={`${partie.id}-titre`} className="flex scroll-mt-44 flex-col lg:scroll-mt-32 gap-4 border-t border-main pt-8">
            <h2 id={`${partie.id}-titre`} className="text-2xl font-bold">
                <span aria-hidden="true" className="mr-3 text-subtitle-accent">{rang + 1}.</span>
                {titre ?? partie.titre}
            </h2>
            {children}
        </section>
    );
}
