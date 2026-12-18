"use client";

import React, {useState} from "react";
import {usePathname} from "next/navigation";
import {useLegislature} from "@/app/(ui)/providers/legislature-provider";
import {ButtonLib} from "@/app/(ui)/component-library/atoms/button/button-lib";
import {SpanLib} from "@/app/(ui)/component-library/atoms/span/span-lib";
import {Landmark, X} from "lucide-react";
import {BadgeLib} from "@/app/(ui)/component-library/atoms/badge/badge-lib";

export function LegislatureSelector() {
    const {legislature, legislatures, setLegislature, loading, unavailableLegislatureNumbers} = useLegislature();
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();
    const [trackedPathname, setTrackedPathname] = useState(pathname);

    // Changer de législature ne doit pas fermer le panneau (l'utilisateur
    // peut vouloir comparer plusieurs législatures d'affilée), seule une navigation vers une autre page le referme
    if (pathname !== trackedPathname) {
        setTrackedPathname(pathname);
        setIsOpen(false);
    }

    // Le hub /statistics n'affiche rien de dépendant d'une législature (juste
    // deux tuiles de choix) et /statistics/avance gère sa propre notion de
    // législature PAR CONTEXTE (1 ou 2 en comparaison, voir StatPicker/
    // EntityResolver) — le sélecteur global n'aurait aucun sens là. Mais
    // /statistics/chiffres-cles/* consomme, lui, directement ce contexte
    // global (`useLegislature()` dans theme-page-client.tsx) : sans le
    // sélecteur ici, il n'y aurait tout simplement AUCUN moyen de changer de
    // législature sur ces pages.
    if (pathname === "/statistics" || pathname.startsWith("/statistics/avance")) return null;

    // Un scrutin appartient à une seule législature : sur sa fiche (/scrutins/[uid]),
    // changer de législature n'aurait aucun effet. Le sélecteur reste sur la liste
    // /scrutins, où il choisit la législature explorée.
    if (pathname.startsWith("/scrutins/")) return null;

    // La page des législatures présente toutes les législatures, avec ses propres onglets.
    if (pathname === "/legislatures") return null;

    // L'accueil présente toujours la législature en cours (lue en base), pas celle choisie.
    if (pathname === "/") return null;

    if (loading) return null;

    return (
        <div className="fixed top-[calc(1rem+env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] z-50">
            {isOpen ? (
                <div className="bg-card border border-main rounded-lg shadow-lg p-4 flex flex-col gap-2 min-w-56">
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
            ) : (
                <ButtonLib
                    icon={Landmark}
                    text={`${legislature?.number}ème`}
                    variant="tertiary"
                    size="small"
                    onClick={() => setIsOpen(true)}
                />
            )}
        </div>
    );
}