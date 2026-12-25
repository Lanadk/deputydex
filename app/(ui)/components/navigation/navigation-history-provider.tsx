"use client";

import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { reprendrePile, suivreNavigation } from "@/app/(ui)/components/navigation/back-navigation";

const CLE = "navigation-pile";

const PagePrecedenteContext = createContext<string | null>(null);

/** Chemin de la page du site d'où l'on vient, ou null si le retour du navigateur n'y mène pas. */
export const usePagePrecedente = () => useContext(PagePrecedenteContext);

function lirePile(): string[] {
    try {
        const valeur: unknown = JSON.parse(window.sessionStorage.getItem(CLE) ?? "[]");
        return Array.isArray(valeur) ? valeur.filter((v): v is string => typeof v === "string") : [];
    } catch {
        return [];
    }
}

function ecrirePile(pile: string[]) {
    try {
        window.sessionStorage.setItem(CLE, JSON.stringify(pile));
    } catch {
        // Stockage refusé (navigation privée) : la pile vit en mémoire jusqu'au rechargement.
    }
}

function pileAuChargement(pathname: string): string[] {
    const entree = window.performance?.getEntriesByType?.("navigation")[0] as PerformanceNavigationTiming | undefined;
    const referent = document.referrer ? new URL(document.referrer) : null;
    return reprendrePile(
        lirePile(),
        pathname,
        entree?.type ?? "navigate",
        referent?.origin === window.location.origin ? referent.pathname : null,
    );
}

export function NavigationHistoryProvider({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const pile = useRef<string[] | null>(null);
    const traversee = useRef(false);
    const [precedente, setPrecedente] = useState<string | null>(null);

    useEffect(() => {
        const onPopState = () => {
            // Un retour qui ne change que l'ancre ou les filtres ne change pas de page.
            traversee.current = window.location.pathname !== pile.current?.at(-1);
        };
        window.addEventListener("popstate", onPopState);
        return () => window.removeEventListener("popstate", onPopState);
    }, []);

    useLayoutEffect(() => {
        pile.current = pile.current === null
            ? pileAuChargement(pathname)
            : suivreNavigation(pile.current, pathname, traversee.current);
        traversee.current = false;
        ecrirePile(pile.current);
        // Un nouvel onglet peut hériter de la pile mémorisée sans avoir d'historique.
        setPrecedente(window.history.length > 1 ? pile.current.at(-2) ?? null : null);
    }, [pathname]);

    return <PagePrecedenteContext.Provider value={precedente}>{children}</PagePrecedenteContext.Provider>;
}