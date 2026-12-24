import { useCallback, useState } from "react";

/** Hauteur de ligne supposée quand le style n'en donne pas. */
const LIGNE_PAR_DEFAUT = 20;

/**
 * Le texte dépasse-t-il `lignes` lignes à sa largeur actuelle ? Mesuré sur la
 * hauteur du contenu, donc juste que le texte soit replié ou non.
 */
export function useDepasseLignes(lignes: number) {
    const [depasse, setDepasse] = useState(false);

    const ref = useCallback((element: HTMLElement | null) => {
        if (!element || typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(() => {
            const ligne = parseFloat(getComputedStyle(element).lineHeight) || LIGNE_PAR_DEFAUT;
            setDepasse(element.scrollHeight > ligne * lignes + 1);
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, [lignes]);

    return [ref, depasse] as const;
}
