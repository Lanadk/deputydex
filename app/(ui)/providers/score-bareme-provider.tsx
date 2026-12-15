"use client";

import React, { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import type { PoidsThemes } from "@/app/domains/deputes/score-personnalise";

const CLE_STOCKAGE = "deputydex:bareme-score";
const EVENEMENT = "deputydex:bareme-score";

type ScoreBaremeContexte = {
    /** Barème choisi par l'utilisateur (en %, total 100) ; null : barème par défaut. */
    poidsChoisis: PoidsThemes | null;
    /** Enregistre un barème ; null revient au barème par défaut. */
    choisir: (poids: PoidsThemes | null) => void;
};

const Contexte = createContext<ScoreBaremeContexte>({ poidsChoisis: null, choisir: () => {} });

function lire(): string | null {
    try {
        return window.localStorage.getItem(CLE_STOCKAGE);
    } catch {
        return null;
    }
}

function abonner(rappel: () => void): () => void {
    window.addEventListener("storage", rappel);
    window.addEventListener(EVENEMENT, rappel);
    return () => {
        window.removeEventListener("storage", rappel);
        window.removeEventListener(EVENEMENT, rappel);
    };
}

/** Barème lu du stockage : un objet de nombres, sinon null. */
export function parserPoids(brut: string | null): PoidsThemes | null {
    if (brut === null) return null;
    try {
        const valeur: unknown = JSON.parse(brut);
        if (typeof valeur !== "object" || valeur === null || Array.isArray(valeur)) return null;
        const entrees = Object.entries(valeur);
        if (entrees.length === 0 || !entrees.every(([, p]) => typeof p === "number" && Number.isFinite(p))) return null;
        return Object.fromEntries(entrees) as PoidsThemes;
    } catch {
        return null;
    }
}

/**
 * Barème du score choisi par l'utilisateur, gardé dans le navigateur
 * (localStorage) et partagé par le classement et les fiches. Rendu serveur :
 * barème par défaut.
 */
export function ScoreBaremeProvider({ children }: { children: React.ReactNode }) {
    const brut = useSyncExternalStore(abonner, lire, () => null);
    const poidsChoisis = useMemo(() => parserPoids(brut), [brut]);

    const choisir = useCallback((poids: PoidsThemes | null) => {
        try {
            if (poids === null) window.localStorage.removeItem(CLE_STOCKAGE);
            else window.localStorage.setItem(CLE_STOCKAGE, JSON.stringify(poids));
        } catch {
            return;
        }
        window.dispatchEvent(new Event(EVENEMENT));
    }, []);

    const valeur = useMemo(() => ({ poidsChoisis, choisir }), [poidsChoisis, choisir]);
    return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export function useScoreBaremeChoisi(): ScoreBaremeContexte {
    return useContext(Contexte);
}
