"use client";

import React from "react";
import {usePathname} from "next/navigation";
import {isPageInterieure} from "@/app/(ui)/components/navigation/back-navigation";
import {PageBackLink} from "@/app/(ui)/components/navigation/page-back-link";
import {
    isLegislatureSelectorHidden,
    LegislatureSelector,
} from "@/app/(ui)/components/legislatures/legislature-selector";

/**
 * Barre du haut des pages de données sur grand écran (≥ lg) : le retour à gauche, le sélecteur de
 * législature à droite. Sous lg, les deux sont dans le bandeau mobile de la sidebar. Sur les pages
 * qui n'ont ni l'un ni l'autre, aucune barre : rien ne réserve de place.
 *
 * `.barre-legislature` redéfinit `--barre-mobile-hauteur` à la hauteur de la barre : les en-têtes
 * collants des fiches se placent dessous sans connaître la barre.
 */
export function LegislatureBar({children}: { children: React.ReactNode }) {
    const pathname = usePathname();
    if (isLegislatureSelectorHidden(pathname) && !isPageInterieure(pathname)) return <>{children}</>;

    return (
        <div className="barre-legislature">
            <div className="barre-legislature__barre">
                <PageBackLink className="mr-auto"/>
                <LegislatureSelector/>
            </div>
            {children}
        </div>
    );
}
