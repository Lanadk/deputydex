/** `?legislature=16` : ouvre une page sur cette législature, sans changer celle du sélecteur ailleurs. */
export const LEGISLATURE_PARAM = "legislature";

/** Lien vers `href` ouvert sur la législature du contenu qui le porte, pas sur celle du sélecteur. */
export function withLegislature(href: string, legislature: number): string {
    return `${href}${href.includes("?") ? "&" : "?"}${LEGISLATURE_PARAM}=${legislature}`;
}
