import React from "react";
import { ThresholdBarsLib } from "@/app/(ui)/component-library/molecules/threshold-bars/threshold-bars-lib";
import { TileGridLib } from "@/app/(ui)/component-library/molecules/tile-grid/tile-grid-lib";
import type { VueFigure } from "@/app/(ui)/components/methodologie/explication.types";
import { casesJours, legendeJours } from "@/app/(ui)/components/methodologie/figures/exemple-jours";
import { casesScrutins, legendeScrutins } from "@/app/(ui)/components/methodologie/figures/exemple-scrutins";

function dessiner(figure: VueFigure): { dessin: React.ReactNode; legende: string } {
    switch (figure.type) {
        case "jours":
            return { dessin: <TileGridLib items={casesJours(figure.vue)} />, legende: legendeJours(figure.vue) };
        case "scrutins":
            return { dessin: <TileGridLib items={casesScrutins(figure.vue)} columns={20} />, legende: legendeScrutins(figure.vue) };
        case "cases": {
            const items = figure.groupes.flatMap(({ nombre, ton, nom }) => Array.from({ length: nombre }, () => ({ tone: ton, name: nom })));
            return { dessin: <TileGridLib items={items} />, legende: figure.legende };
        }
        case "barres": {
            const bars = figure.barres.map(({ nom, valeur, ton, affiche }) => ({ name: nom, value: valeur, tone: ton, display: affiche }));
            const threshold = figure.seuil && { value: figure.seuil.valeur, name: figure.seuil.nom };
            return { dessin: <ThresholdBarsLib bars={bars} threshold={threshold} />, legende: figure.legende };
        }
    }
}

/** Figure du calcul sur un exemple inventé : des cases ou des barres qui changent d'état à chaque étape. */
export function FigureCalcul({ figure }: Readonly<{ figure: VueFigure }>) {
    const { dessin, legende } = dessiner(figure);
    return (
        <figure className="flex flex-col gap-3 rounded-lg border border-main bg-surface-1 p-4">
            {dessin}
            <figcaption aria-live="polite" className="text-sm">
                <strong>{legende}</strong>{" "}
                <span className="text-subtitle-accent">Exemple inventé.</span>
            </figcaption>
        </figure>
    );
}
