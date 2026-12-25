"use client";

import React from "react";
import Link from "next/link";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { FigureCalcul } from "@/app/(ui)/components/methodologie/figures/figure-calcul";
import { cheminGraphique } from "@/app/(ui)/components/methodologie/lien-comprendre";

/** Ce qu'on trouvera sur la page d'un graphique, sans quitter la bibliothèque (grand écran). */
export function ApercuGraphique({ graphique, couleur }: Readonly<{ graphique: ExplicationGraphique; couleur: string }>) {
    return (
        <aside aria-label="Aperçu de la méthodologie" className="flex flex-col gap-5 rounded-xl border border-main bg-surface-2 p-6" style={{ borderTop: `4px solid var(${couleur})` }}>
            <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-subtitle-accent">Aperçu</p>
                <h3 className="text-xl font-bold leading-snug">{graphique.montre}</h3>
                <p className="text-sm text-subtitle-accent">{graphique.titre}</p>
            </div>

            <ol className="flex flex-col gap-2">
                {graphique.etapes.map((etape, i) => (
                    <li key={etape.titre} className="flex items-baseline gap-3 text-sm">
                        <span aria-hidden="true" className="w-4 shrink-0 font-bold text-accent tabular-nums">{i + 1}</span>
                        {etape.titre}
                    </li>
                ))}
            </ol>

            <FigureCalcul figure={graphique.etapes.at(-1)!.figure} />

            <Link href={cheminGraphique(graphique.id)} prefetch={false} className="self-start rounded-lg border border-accent px-4 py-2 text-sm font-semibold text-accent hover:bg-surface-3">
                Ouvrir la méthodologie →
            </Link>
        </aside>
    );
}
