"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LEGISLATURE_PARAM } from "@/app/_shared/legislature/legislature-link";

/**
 * Filtres gardés dans l'adresse : le retour du navigateur les retrouve et le lien se partage.
 * Changer un filtre ramène à la première page.
 */
export function useUrlFiltres() {
    const params = useSearchParams();
    const lire = (cle: string) => params.get(cle) ?? "";
    const ecrire = useCallback((changements: Record<string, string>) => {
        const suivants = new URLSearchParams(window.location.search);
        if (!("page" in changements)) suivants.delete("page");
        for (const [cle, valeur] of Object.entries(changements)) {
            if (valeur) suivants.set(cle, valeur);
            else suivants.delete(cle);
        }
        const requete = suivants.toString();
        window.history.replaceState(null, "", requete ? `?${requete}` : window.location.pathname);
    }, []);
    return [lire, ecrire] as const;
}

const SEARCH_DEBOUNCE_MS = 300;

/** Recherche saisie ; retenue dans l'adresse après une pause dans la frappe. */
export function useRecherche() {
    const [lire, ecrire] = useUrlFiltres();
    const q = lire("q");
    const [search, setSearch] = useState(q);
    useEffect(() => {
        if (search === q) return;
        const timer = setTimeout(() => ecrire({ q: search }), SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timer);
    }, [search, q, ecrire]);
    return { search, setSearch, q };
}

const isFromLink = (legislature: number | undefined) =>
    new URLSearchParams(window.location.search).get(LEGISLATURE_PARAM) === String(legislature);

/**
 * Retire de l'adresse les filtres liés à `valeur` (la législature) quand elle change.
 * Un lien `?legislature=16&dossier=…` les garde : ses filtres vont avec sa législature.
 */
export function useEffacerAuChangement(valeur: number | undefined, cles: readonly string[]) {
    const [, ecrire] = useUrlFiltres();
    const precedente = useRef(valeur);
    const aEffacer = useRef(cles);
    useEffect(() => {
        if (precedente.current !== undefined && valeur !== precedente.current && !isFromLink(valeur)) {
            ecrire(Object.fromEntries(aEffacer.current.map((cle) => [cle, ""])));
        }
        precedente.current = valeur;
    }, [valeur, ecrire]);
}
