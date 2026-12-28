const GESTURES = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

/** Le temps que les données d'une page arrivent. */
const MAX_WAIT_MS = 10_000;

/**
 * Amène la section `id` en haut de l'écran, et l'y garde pendant que la page se
 * charge : elle peut arriver après l'ouverture, et ce qui la précède grandit.
 * S'arrête dès que l'utilisateur agit.
 */
export function followAnchor(id: string): () => void {
    // Pas de requestAnimationFrame : il attend, dans un onglet ouvert en arrière-plan.
    let pending: ReturnType<typeof setTimeout> | undefined;
    const align = () => {
        pending = undefined;
        document.getElementById(id)?.scrollIntoView({ block: "start" });
    };
    const schedule = () => {
        pending ??= setTimeout(align, 16);
    };
    const mutations = new MutationObserver(schedule);
    const stop = () => {
        clearTimeout(pending);
        clearTimeout(timer);
        mutations.disconnect();
        for (const gesture of GESTURES) window.removeEventListener(gesture, stop, { capture: true });
    };
    const timer = setTimeout(stop, MAX_WAIT_MS);
    mutations.observe(document.body, { childList: true, subtree: true });
    for (const gesture of GESTURES) window.addEventListener(gesture, stop, { capture: true, passive: true });
    schedule();
    return stop;
}
