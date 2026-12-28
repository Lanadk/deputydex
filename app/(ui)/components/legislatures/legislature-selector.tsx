"use client";

import React, {useState} from "react";
import {usePathname} from "next/navigation";
import {useLegislature} from "@/app/(ui)/providers/legislature-provider";
import {ButtonLib} from "@/app/(ui)/component-library/atoms/button/button-lib";
import {SpanLib} from "@/app/(ui)/component-library/atoms/span/span-lib";
import {Landmark, X} from "lucide-react";
import {BadgeLib} from "@/app/(ui)/component-library/atoms/badge/badge-lib";

/**
 * Pages où le sélecteur n'a pas de sens : la barre qui le porte n'y est pas affichée non plus.
 *
 * Le hub /statistics n'affiche rien de dépendant d'une législature (juste
 * deux tuiles de choix) et /statistics/avance gère sa propre notion de
 * législature PAR CONTEXTE (1 ou 2 en comparaison, voir StatPicker/
 * EntityResolver) — le sélecteur global n'aurait aucun sens là. Mais
 * /statistics/chiffres-cles/* consomme, lui, directement ce contexte
 * global (`useLegislature()` dans theme-page-client.tsx) : sans le
 * sélecteur ici, il n'y aurait tout simplement AUCUN moyen de changer de
 * législature sur ces pages.
 */
export function isLegislatureSelectorHidden(pathname: string): boolean {
    if (pathname === "/statistics" || pathname.startsWith("/statistics/avance")) return true;

    // L'assistant cherche dans toutes les législatures ; c'est la question qui en choisit une.
    if (pathname === "/assistant") return true;

    // Un scrutin appartient à une seule législature : sur sa fiche (/scrutins/[uid]),
    // changer de législature n'aurait aucun effet. Le sélecteur reste sur la liste
    // /scrutins, où il choisit la législature explorée.
    if (pathname.startsWith("/scrutins/")) return true;

    // De même pour un débat ou une question : leur adresse désigne une seule législature.
    if (pathname.startsWith("/debats/seance/") || pathname.startsWith("/debats/question/")) return true;

    // La liste des députés d'un groupe porte sur la législature en cours (députés en exercice).
    if (/^\/groupes\/[^/]+\/deputes$/.test(pathname)) return true;

    // La page des législatures présente toutes les législatures, avec ses propres onglets.
    if (pathname === "/legislatures") return true;

    // L'accueil présente toujours la législature en cours (lue en base), pas celle choisie.
    return pathname === "/";
}

/**
 * Bouton de législature et son panneau, à loger dans une barre du haut (bandeau mobile de la
 * sidebar, `LegislatureBar` sur grand écran) : le panneau s'ouvre en dessous, ancré à droite.
 */
export function LegislatureSelector() {
    const {legislature, legislatures, setLegislature, loading, unavailableLegislatureNumbers} = useLegislature();
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();
    const [trackedPathname, setTrackedPathname] = useState(pathname);

    // Le panneau se referme au choix d'une législature, ou à la navigation vers une autre page.
    if (pathname !== trackedPathname) {
        setTrackedPathname(pathname);
        setIsOpen(false);
    }

    if (isLegislatureSelectorHidden(pathname)) return null;

    if (loading) return null;

    return (
        <div className="relative">
            <ButtonLib
                icon={Landmark}
                text={`${legislature?.number}ème`}
                variant="tertiary"
                size="small"
                onClick={() => setIsOpen((open) => !open)}
            />
            {isOpen && (
                <div className="absolute right-0 top-full mt-2 bg-card border border-main rounded-lg shadow-lg p-4 flex flex-col gap-2 w-max min-w-56 max-w-[calc(100vw-2rem)] [&_.sidebar-link]:whitespace-nowrap">
                    <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                            <Landmark className="text-subtitle-accent" />
                            <SpanLib className="font-semibold">Législature</SpanLib>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="theme-close-btn"
                        >
                            <X size={16} />
                        </button>
                    </div>

                    <div className="flex flex-col gap-1">
                        {legislatures.map(l => {
                            const isUnavailable = unavailableLegislatureNumbers.has(l.number);

                            return (
                                <button
                                    key={l.id}
                                    disabled={isUnavailable}
                                    title={isUnavailable ? "Non disponible sur cette page pour cette législature" : undefined}
                                    onClick={() => {
                                        if (isUnavailable) return;
                                        setLegislature(l);
                                        setIsOpen(false);
                                    }}
                                    className={`flex items-center justify-between px-3 py-2 rounded-lg gap-2 sidebar-link ${legislature?.id === l.id ? "sidebar-link--active" : ""} ${isUnavailable ? "opacity-40 cursor-not-allowed" : ""}`}
                                >
                                    <SpanLib>{l.number} ème législature</SpanLib>
                                    {!l.endDate
                                        ? <BadgeLib text="en cours" variant="primary" />
                                        : <BadgeLib text="archive" variant="secondary" />
                                    }
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}