"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type { EtapeCalcul } from "@/app/(ui)/components/methodologie/explication.types";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FigureCalcul } from "@/app/(ui)/components/methodologie/figure-calcul";
import { PanneauSql } from "@/app/(ui)/components/methodologie/panneau-sql";
import { datasetsGateway } from "@/app/(ui)/gateways/datasets/datasets.gateway";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

const GRAND_ECRAN = "(min-width: 1024px)";

function Fleche({ libelle, inactive, onClick, children }: Readonly<{ libelle: string; inactive: boolean; onClick: () => void; children: React.ReactNode }>) {
    return (
        <button type="button" aria-label={libelle} disabled={inactive} onClick={onClick} className="flex h-11 w-16 items-center justify-center rounded-lg border border-main bg-surface-2 disabled:opacity-30">
            {children}
        </button>
    );
}

/**
 * Sur grand écran : les étapes à gauche, la figure et le SQL à droite, pilotés
 * par l'étape lue (au défilement ou au clic). Sur petit écran : une étape à la
 * fois, avec « précédent » et « suivant » à place fixe, pour ne pas faire sauter la page.
 */
export function CalculPasAPas({ etapes }: Readonly<{ etapes: EtapeCalcul[] }>) {
    const [active, setActive] = useState(0);
    const liste = useRef<HTMLOListElement>(null);
    const fichiers = useRef(new Map<string, Promise<string>>());

    const charger = useCallback((fichier: string) => {
        const connu = fichiers.current.get(fichier);
        if (connu) return connu;
        const demande = datasetsGateway.getCalculSql(fichier).then((r) => r.sql);
        fichiers.current.set(fichier, demande);
        demande.catch(() => fichiers.current.delete(fichier));
        return demande;
    }, []);

    useEffect(() => {
        // Sur grand écran seulement : ailleurs, c'est le lecteur qui change d'étape.
        if (typeof IntersectionObserver === "undefined" || !globalThis.matchMedia?.(GRAND_ECRAN).matches) return;
        const observateur = new IntersectionObserver(
            (entrees) => entrees.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.etape))),
            { rootMargin: "-45% 0px -50% 0px" },
        );
        liste.current?.querySelectorAll("[data-etape]").forEach((el) => observateur.observe(el));
        return () => observateur.disconnect();
    }, [etapes]);

    const etape = etapes[active] ?? etapes[0]!;
    return (
        <>
            <div className="flex min-w-0 flex-col gap-3 lg:hidden">
                <div className="flex items-center justify-between gap-2">
                    <Fleche libelle="Étape précédente" inactive={active === 0} onClick={() => setActive(active - 1)}><ChevronLeft className="h-5 w-5" /></Fleche>
                    <p aria-live="polite" className="text-sm font-semibold">Étape {active + 1} sur {etapes.length}</p>
                    <Fleche libelle="Étape suivante" inactive={active === etapes.length - 1} onClick={() => setActive(active + 1)}><ChevronRight className="h-5 w-5" /></Fleche>
                </div>
                <div aria-hidden="true" className="flex gap-1">
                    {etapes.map((e, i) => <span key={e.titre} className={cn("h-1 flex-1 rounded-full transition-colors", i <= active ? "bg-[var(--chart-1)]" : "bg-surface-3")} />)}
                </div>
                <div className="min-h-28">
                    <h3 className="text-lg font-semibold">{etape.titre}</h3>
                    <p className="text-sm">{etape.texte}</p>
                </div>
                <FigureCalcul figure={etape.figure} />
                <PanneauSql code={etape.code} charger={charger} extrait />
            </div>
        <div className="hidden lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8">
            <ol ref={liste} className="flex flex-col pb-48">
                {etapes.map((e, i) => (
                    <li key={e.titre} data-etape={i} className="min-h-64">
                        <button
                            type="button"
                            aria-current={i === active ? "step" : undefined}
                            onClick={() => setActive(i)}
                            className={cn(
                                "flex w-full gap-4 rounded-lg border-l-4 p-4 text-left transition-all duration-300",
                                i === active ? "border-accent bg-surface-1" : "border-main opacity-50 hover:opacity-100",
                            )}
                        >
                            <span aria-hidden="true" className="text-3xl font-bold text-accent">{i + 1}</span>
                            <span className="flex flex-col gap-1">
                                <span className="text-lg font-semibold">{e.titre}</span>
                                <span className="text-sm">{e.texte}</span>
                            </span>
                        </button>
                    </li>
                ))}
            </ol>
            <div>
                <div className="sticky top-20 flex flex-col gap-3">
                    <FigureCalcul figure={etape.figure} />
                    <PanneauSql code={etape.code} charger={charger} />
                </div>
            </div>
        </div>
        </>
    );
}
