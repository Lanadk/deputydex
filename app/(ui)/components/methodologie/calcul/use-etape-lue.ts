import { useCallback, useEffect, useRef, useState } from "react";
import { activeAnchor } from "@/app/(ui)/component-library/template/sections/anchor-section/active-anchor";

const GRAND_ECRAN = "(min-width: 1024px)";

/** Hauteur à l'écran, en pixels, à partir de laquelle l'étape arrivée là est celle qu'on lit. */
const LIGNE_DE_LECTURE = 300;

/** Position d'arrivée d'une étape cliquée : la marge `scroll-mt-40` de sa ligne. */
const ARRIVEE_DU_CLIC = 160;

/** Ce qui rend la main au défilement : la fin de l'animation, ou un geste du lecteur. */
const FIN_DU_TRAJET = ["scrollend", "wheel", "touchstart", "keydown"];

/** L'étape en cours : suivie au défilement sur grand écran, ou choisie par le lecteur. */
export function useEtapeLue() {
    const [active, setActive] = useState(0);
    const liste = useRef<HTMLOListElement>(null);
    // L'étape cliquée, tant que la page défile vers elle : celles traversées ne s'affichent pas.
    const visee = useRef<number | null>(null);

    useEffect(() => {
        // Sur petit écran, c'est le lecteur qui change d'étape.
        if (!globalThis.matchMedia?.(GRAND_ECRAN).matches) return;
        const mesurer = () => {
            const positions = [...(liste.current?.querySelectorAll<HTMLElement>("[data-step]") ?? [])]
                .map((el) => ({ id: el.dataset.step!, top: el.getBoundingClientRect().top, line: LIGNE_DE_LECTURE }));
            const lue = activeAnchor(positions, String(visee.current));
            if (lue === undefined || (visee.current !== null && Number(lue) !== visee.current)) return;
            visee.current = null;
            setActive(Number(lue));
        };
        const rendre = () => { visee.current = null; };
        window.addEventListener("scroll", mesurer, { passive: true });
        FIN_DU_TRAJET.forEach((evenement) => window.addEventListener(evenement, rendre, { passive: true }));
        return () => {
            window.removeEventListener("scroll", mesurer);
            FIN_DU_TRAJET.forEach((evenement) => window.removeEventListener(evenement, rendre));
        };
    }, []);

    /** Choisit une étape et amène sa ligne à la ligne de lecture : sinon le défilement suivant repart de l'ancienne. */
    const viser = useCallback((index: number, ligne: HTMLElement) => {
        setActive(index);
        if (Math.abs(ligne.getBoundingClientRect().top - ARRIVEE_DU_CLIC) > 1) visee.current = index;
        const sobre = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
        ligne.scrollIntoView?.({ block: "start", behavior: sobre ? "instant" : "smooth" });
    }, []);

    return { active, setActive, viser, liste };
}
