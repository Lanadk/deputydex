export interface BackTarget {
    href: string;
    label: string;
}

/** Pages du menu : on y entre directement, elles n'ont pas de retour. */
const ROOT_PAGES: Record<string, string> = {
    "/": "Accueil",
    "/deputes": "Députés",
    "/hemicycle": "Hémicycle",
    "/groupes": "Groupes",
    "/scrutins": "Scrutins",
    "/amendements": "Amendements",
    "/debats": "Débats publics",
    "/legislatures": "Législatures",
    "/classement": "Classement",
    "/statistics": "Statistiques",
    "/data-sources": "Data Sources",
    "/methodologie": "Méthodologie",
    "/about-us": "About us",
    "/mentions-legales": "Mentions légales",
};

/** Pages intérieures : leur nom, et la page au-dessus quand il n'y a pas de page précédente. */
const INNER_PAGES: { pattern: RegExp; label: string; parent: (segments: string[]) => string }[] = [
    { pattern: /^\/deputes\/[^/]+$/, label: "Député", parent: () => "/deputes" },
    { pattern: /^\/groupes\/[^/]+$/, label: "Groupe", parent: () => "/groupes" },
    { pattern: /^\/groupes\/[^/]+\/deputes$/, label: "Députés du groupe", parent: ([, code]) => `/groupes/${code}` },
    { pattern: /^\/scrutins\/[^/]+$/, label: "Scrutin", parent: () => "/scrutins" },
    { pattern: /^\/amendements\/[^/]+$/, label: "Amendement", parent: () => "/amendements" },
    // Un dossier n'a pas de liste à lui : sans page précédente, on revient aux amendements.
    { pattern: /^\/dossiers\/[^/]+$/, label: "Dossier", parent: () => "/amendements" },
    { pattern: /^\/debats\/seance\/[^/]+\/[^/]+$/, label: "Débat", parent: () => "/debats" },
    { pattern: /^\/debats\/question\/[^/]+$/, label: "Question", parent: () => "/debats" },
    { pattern: /^\/debats\/[^/]+$/, label: "Débats", parent: () => "/debats" },
    { pattern: /^\/methodologie\/graphiques\/[^/]+$/, label: "Méthode", parent: () => "/methodologie" },
    { pattern: /^\/statistics\/chiffres-cles$/, label: "Chiffres clés", parent: () => "/statistics" },
    { pattern: /^\/statistics\/chiffres-cles\/[^/]+$/, label: "Thème", parent: () => "/statistics/chiffres-cles" },
    { pattern: /^\/statistics\/avance$/, label: "Statistiques avancées", parent: () => "/statistics" },
];

const findInnerPage = (pathname: string) => INNER_PAGES.find(({ pattern }) => pattern.test(pathname));

export const isInnerPage = (pathname: string): boolean => findInnerPage(pathname) !== undefined;

const pageName = (pathname: string): string | undefined => ROOT_PAGES[pathname] ?? findInnerPage(pathname)?.label;

/** Où mène le retour depuis `pathname`, ou null sur les pages qui n'en ont pas. */
export function getBackTarget(pathname: string, previousPath: string | null): BackTarget | null {
    const page = findInnerPage(pathname);
    if (!page) return null;

    const previousLabel = previousPath ? pageName(previousPath) : undefined;
    if (previousPath && previousLabel) return { href: previousPath, label: previousLabel };

    const parent = page.parent(pathname.split("/").filter(Boolean));
    return { href: parent, label: pageName(parent) ?? "Retour" };
}

/**
 * Pages visitées dans cet onglet, la courante en dernier. Un retour du navigateur (`isTraversal`)
 * vers une page déjà vue retire ce qui la suit ; toute autre arrivée s'ajoute.
 */
export function trackNavigation(stack: string[], pathname: string, isTraversal: boolean): string[] {
    if (stack.at(-1) === pathname) return stack;
    const seenIndex = isTraversal ? stack.lastIndexOf(pathname) : -1;
    return seenIndex >= 0 ? stack.slice(0, seenIndex + 1) : [...stack, pathname].slice(-50);
}

/** Pile au chargement complet d'une page : celle mémorisée, si la façon d'arriver la prolonge. */
export function restoreStack(
    storedStack: string[],
    pathname: string,
    navigationType: "navigate" | "reload" | "back_forward" | "prerender",
    referrerPath: string | null,
): string[] {
    if (navigationType === "reload" && storedStack.at(-1) === pathname) return storedStack;
    if (navigationType === "back_forward") return trackNavigation(storedStack, pathname, true);
    if (referrerPath !== null && storedStack.at(-1) === referrerPath) return trackNavigation(storedStack, pathname, false);
    return [pathname];
}