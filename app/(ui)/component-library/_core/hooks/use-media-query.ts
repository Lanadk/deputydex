import { useCallback, useSyncExternalStore } from "react";

/**
 * Suit une media query en direct. `null` côté serveur et pendant l'hydratation,
 * puis la vraie valeur : le premier rendu client est identique au HTML du serveur.
 */
export function useMediaQuery(query: string): boolean | null {
    const subscribe = useCallback((onChange: () => void) => {
        const media = window.matchMedia(query);
        media.addEventListener("change", onChange);
        return () => media.removeEventListener("change", onChange);
    }, [query]);

    return useSyncExternalStore(
        subscribe,
        () => window.matchMedia(query).matches,
        () => null,
    );
}
