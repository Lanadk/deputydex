"use client";

import { useCallback } from "react";
import { useSearchParams } from "next/navigation";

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
