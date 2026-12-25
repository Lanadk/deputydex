export interface PageCible {
    href: string;
    label: string;
}

/** Pages du menu : on y entre directement, elles n'ont pas de retour. */
const PAGES_RACINES: Record<string, string> = {
    "/": "Accueil",
    "/deputes": "Députés",
    "/hemicycle": "Hémicycle",
    "/groupes": "Groupes",
    "/scrutins": "Scrutins",
    "/debats": "Débats publics",
    "/legislatures": "Législatures",
    "/classement": "Classement",
    "/statistics": "Statistiques",
    "/data-sources": "Data Sources",
    "/about-us": "About us",
    "/contribute": "Contribuer",
    "/mentions-legales": "Mentions légales",
};

/** Pages intérieures : leur nom, et la page au-dessus quand il n'y a pas de page précédente. */
const PAGES_INTERIEURES: { motif: RegExp; label: string; parent: (segments: string[]) => string }[] = [
    { motif: /^\/deputes\/[^/]+$/, label: "Député", parent: () => "/deputes" },
    { motif: /^\/groupes\/[^/]+$/, label: "Groupe", parent: () => "/groupes" },
    { motif: /^\/groupes\/[^/]+\/deputes$/, label: "Députés du groupe", parent: ([, code]) => `/groupes/${code}` },
    { motif: /^\/scrutins\/[^/]+$/, label: "Scrutin", parent: () => "/scrutins" },
    { motif: /^\/debats\/seance\/[^/]+\/[^/]+$/, label: "Débat", parent: () => "/debats" },
    { motif: /^\/debats\/question\/[^/]+$/, label: "Question", parent: () => "/debats" },
    { motif: /^\/debats\/[^/]+$/, label: "Débats", parent: () => "/debats" },
    { motif: /^\/statistics\/chiffres-cles$/, label: "Chiffres clés", parent: () => "/statistics" },
    { motif: /^\/statistics\/chiffres-cles\/[^/]+$/, label: "Thème", parent: () => "/statistics/chiffres-cles" },
    { motif: /^\/statistics\/avance$/, label: "Statistiques avancées", parent: () => "/statistics" },
];

const pageInterieure = (pathname: string) => PAGES_INTERIEURES.find(({ motif }) => motif.test(pathname));

export const isPageInterieure = (pathname: string): boolean => pageInterieure(pathname) !== undefined;

const nomPage = (pathname: string): string | undefined => PAGES_RACINES[pathname] ?? pageInterieure(pathname)?.label;

/** Où mène le retour depuis `pathname`, ou null sur les pages qui n'en ont pas. */
export function cibleRetour(pathname: string, precedente: string | null): PageCible | null {
    const page = pageInterieure(pathname);
    if (!page) return null;

    const labelPrecedente = precedente ? nomPage(precedente) : undefined;
    if (precedente && labelPrecedente) return { href: precedente, label: labelPrecedente };

    const parent = page.parent(pathname.split("/").filter(Boolean));
    return { href: parent, label: nomPage(parent) ?? "Retour" };
}

/**
 * Pages visitées dans cet onglet, la courante en dernier. Un retour du navigateur (`traversee`)
 * vers une page déjà vue retire ce qui la suit ; toute autre arrivée s'ajoute.
 */
export function suivreNavigation(pile: string[], pathname: string, traversee: boolean): string[] {
    if (pile.at(-1) === pathname) return pile;
    const dejaVue = traversee ? pile.lastIndexOf(pathname) : -1;
    return dejaVue >= 0 ? pile.slice(0, dejaVue + 1) : [...pile, pathname].slice(-50);
}

/** Pile au chargement complet d'une page : celle mémorisée, si la façon d'arriver la prolonge. */
export function reprendrePile(
    memorisee: string[],
    pathname: string,
    arrivee: "navigate" | "reload" | "back_forward" | "prerender",
    referent: string | null,
): string[] {
    if (arrivee === "reload" && memorisee.at(-1) === pathname) return memorisee;
    if (arrivee === "back_forward") return suivreNavigation(memorisee, pathname, true);
    if (referent !== null && memorisee.at(-1) === referent) return suivreNavigation(memorisee, pathname, false);
    return [pathname];
}