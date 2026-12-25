"use client";

import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { restoreStack, trackNavigation } from "@/app/(ui)/components/navigation/back-navigation";

const STORAGE_KEY = "navigation-stack";

const PreviousPathContext = createContext<string | null>(null);

/** Chemin de la page du site d'où l'on vient, ou null si le retour du navigateur n'y mène pas. */
export const usePreviousPath = () => useContext(PreviousPathContext);

function readStack(): string[] {
    try {
        const value: unknown = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? "[]");
        return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
    } catch {
        return [];
    }
}

function writeStack(stack: string[]) {
    try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stack));
    } catch {
        // Stockage refusé (navigation privée) : la pile vit en mémoire jusqu'au rechargement.
    }
}

function initialStack(pathname: string): string[] {
    const entry = window.performance?.getEntriesByType?.("navigation")[0] as PerformanceNavigationTiming | undefined;
    const referrer = document.referrer ? new URL(document.referrer) : null;
    return restoreStack(
        readStack(),
        pathname,
        entry?.type ?? "navigate",
        referrer?.origin === window.location.origin ? referrer.pathname : null,
    );
}

export function NavigationHistoryProvider({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const stack = useRef<string[] | null>(null);
    const isTraversal = useRef(false);
    const [previousPath, setPreviousPath] = useState<string | null>(null);

    useEffect(() => {
        const onPopState = () => {
            // Un retour qui ne change que l'ancre ou les filtres ne change pas de page.
            isTraversal.current = window.location.pathname !== stack.current?.at(-1);
        };
        window.addEventListener("popstate", onPopState);
        return () => window.removeEventListener("popstate", onPopState);
    }, []);

    useLayoutEffect(() => {
        stack.current = stack.current === null
            ? initialStack(pathname)
            : trackNavigation(stack.current, pathname, isTraversal.current);
        isTraversal.current = false;
        writeStack(stack.current);
        // Un nouvel onglet peut hériter de la pile mémorisée sans avoir d'historique.
        setPreviousPath(window.history.length > 1 ? stack.current.at(-2) ?? null : null);
    }, [pathname]);

    return <PreviousPathContext.Provider value={previousPath}>{children}</PreviousPathContext.Provider>;
}