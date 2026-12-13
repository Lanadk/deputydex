/**
 * Quand proposer d'installer Députédex sur l'écran d'accueil d'un téléphone.
 *
 * Seule la date de fermeture du bandeau est gardée dans le navigateur (préférence
 * d'affichage, voir les mentions légales). L'intérêt du visiteur (pages vues, temps
 * passé) est compté en mémoire, pour la visite en cours, sans rien enregistrer.
 */

export const INSTALL_PROMPT_STORAGE_KEY = "deputydex:install-prompt-dismissed-at";

/** Délai avant de reproposer l'installation à qui a fermé le bandeau. */
export const INSTALL_PROMPT_SNOOZE_DAYS = 5;

/** Le bandeau attend que le visiteur ait vu ce nombre de pages… */
export const INSTALL_PROMPT_MIN_PAGES = 2;
/** … ou passé ce temps sur le site. */
export const INSTALL_PROMPT_DELAY_MS = 30_000;

const DAY_MS = 24 * 60 * 60 * 1000;

export type InstallPlatform =
    /** Chrome, Edge, Samsung Internet… : le navigateur installe en un geste (événement `beforeinstallprompt`). */
    | "one-tap"
    /** Safari sur iPhone : l'utilisateur passe par Partager → « Sur l'écran d'accueil ». */
    | "ios-safari";

/** Vrai tant que la fermeture du bandeau date de moins de `INSTALL_PROMPT_SNOOZE_DAYS` jours. */
export function isSnoozed(dismissedAt: number | null, now: number): boolean {
    if (dismissedAt === null) return false;
    return now - dismissedAt < INSTALL_PROMPT_SNOOZE_DAYS * DAY_MS;
}

/** Lit la date de fermeture enregistrée ; `null` si absente, illisible ou stockage inaccessible. */
export function parseDismissedAt(raw: string | null): number | null {
    if (raw === null) return null;
    const value = Number(raw);
    return Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * Navigateurs d'iOS qui ne sont pas Safari : Chrome, Firefox, Edge, Opera, l'app Google,
 * et les navigateurs intégrés aux applications (Instagram, Facebook, LinkedIn…).
 */
const IOS_OTHER_BROWSER = /CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|Instagram|FBAN|FBAV|LinkedInApp|Twitter|Snapchat|TikTok|musical_ly/i;

/** Safari sur iPhone ou iPod, d'après son user agent. */
export function isIosSafari(userAgent: string): boolean {
    return /iPhone|iPod/.test(userAgent) && /Safari\//.test(userAgent) && !IOS_OTHER_BROWSER.test(userAgent);
}

export interface InstallPromptState {
    platform: InstallPlatform | null;
    /** Téléphone (sous le palier `sm`) ; `null` tant que la largeur n'est pas connue. */
    isPhone: boolean | null;
    /** Site ouvert depuis l'écran d'accueil, déjà en mode application. */
    isStandalone: boolean;
    dismissedAt: number | null;
    pagesViewed: number;
    delayElapsed: boolean;
    now: number;
}

export function shouldShowInstallPrompt(state: InstallPromptState): boolean {
    if (state.platform === null || state.isPhone !== true || state.isStandalone) return false;
    if (isSnoozed(state.dismissedAt, state.now)) return false;
    return state.pagesViewed >= INSTALL_PROMPT_MIN_PAGES || state.delayElapsed;
}
