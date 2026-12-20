/**
 * Menu latéral : le choix « ouvert » ou « replié » fait sur grand écran est gardé dans le
 * navigateur (préférence d'affichage, voir les mentions légales). Sur mobile le menu se superpose
 * à la page : il s'ouvre à la demande et n'est jamais mémorisé.
 */

export const SIDEBAR_STORAGE_KEY = "deputydex:sidebar-open";

/** Lit le choix enregistré ; `null` si absent ou illisible (le menu s'ouvre alors par défaut). */
export function parseSidebarOpen(raw: string | null): boolean | null {
    if (raw === "true") return true;
    if (raw === "false") return false;
    return null;
}

export function readSidebarOpen(): boolean | null {
    try {
        return parseSidebarOpen(window.localStorage.getItem(SIDEBAR_STORAGE_KEY));
    } catch {
        return null;
    }
}

export function writeSidebarOpen(open: boolean): void {
    try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(open));
    } catch {
        // Stockage indisponible (navigation privée, quota) : le choix vaut pour la visite en cours seulement.
    }
}
