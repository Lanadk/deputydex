"use client";

import React from "react";
import {usePathname} from "next/navigation";
import {
    isLegislatureSelectorHidden,
    LegislatureSelector,
} from "@/app/(ui)/components/legislatures/legislature-selector";

/**
 * Barre du haut des pages de données sur grand écran (≥ lg), qui porte le sélecteur de législature
 * au lieu de le laisser flotter sur le contenu. Sous lg, le sélecteur est dans le bandeau mobile de la
 * sidebar. Sur les pages où il n'a pas de sens, aucune barre : rien ne réserve de place.
 *
 * `.barre-legislature` redéfinit `--barre-mobile-hauteur` à la hauteur de la barre : les en-têtes
 * collants des fiches se placent dessous sans connaître la barre.
 */
export function LegislatureBar({children}: { children: React.ReactNode }) {
    const pathname = usePathname();
    if (isLegislatureSelectorHidden(pathname)) return <>{children}</>;

    return (
        <div className="barre-legislature">
            <div className="barre-legislature__barre">
                <LegislatureSelector/>
            </div>
            {children}
        </div>
    );
}
