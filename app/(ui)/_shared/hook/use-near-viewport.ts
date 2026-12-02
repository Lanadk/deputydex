import { useEffect, useRef, useState } from "react";

/** Marge autour de l'écran : une section commence à charger un peu avant d'être visible. */
const DEFAULT_ROOT_MARGIN = "400px 0px";

/**
 * Passe à `true` (et y reste) quand l'élément de `ref` approche de l'écran. Un élément
 * masqué (`hidden`, onglet fermé) n'approche jamais de l'écran tant qu'il le reste.
 * `enabled: false` : `true` d'emblée, sans observer. Sans IntersectionObserver : `true`.
 */
export function useNearViewport<T extends Element>(enabled = true, rootMargin = DEFAULT_ROOT_MARGIN) {
    const ref = useRef<T>(null);
    const [near, setNear] = useState(() => !enabled || typeof IntersectionObserver === "undefined");

    useEffect(() => {
        const element = ref.current;
        if (near || !element) return;
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setNear(true);
                    observer.disconnect();
                }
            },
            { rootMargin }
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, [near, rootMargin]);

    return { ref, near };
}
