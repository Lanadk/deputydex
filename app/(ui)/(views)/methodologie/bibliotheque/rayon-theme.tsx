import React from "react";
import { CarteGraphique } from "@/app/(ui)/(views)/methodologie/bibliotheque/carte-graphique";
import type { Rayon } from "@/app/(ui)/(views)/methodologie/bibliotheque/rayons";
import { ListeAVenir } from "@/app/(ui)/(views)/methodologie/liste-a-venir";

export function RayonTheme({ rayon, apercu, recherche, onSurvol }: Readonly<{ rayon: Rayon; apercu?: string; recherche: boolean; onSurvol: (id: string) => void }>) {
    const { theme, graphiques, aVenir } = rayon;
    return (
        <section id={theme.id} aria-labelledby={`${theme.id}-titre`} className="flex scroll-mt-20 flex-col gap-6">
            <div className="flex flex-col gap-2 pl-4" style={{ borderLeft: `4px solid var(${theme.couleur})` }}>
                <h2 id={`${theme.id}-titre`} className="text-2xl font-bold">{theme.title}</h2>
                <p className="max-w-xl text-sm leading-relaxed text-subtitle-accent">{theme.enBref}</p>
            </div>
            <ul className="flex flex-col gap-3">
                {graphiques.map((g) => (
                    <li key={g.id}>
                        <CarteGraphique graphique={g} couleur={theme.couleur} apercu={apercu === g.id} onSurvol={onSurvol} />
                    </li>
                ))}
            </ul>
            {aVenir.length > 0 && <ListeAVenir liste={aVenir} ouverte={recherche} />}
        </section>
    );
}
