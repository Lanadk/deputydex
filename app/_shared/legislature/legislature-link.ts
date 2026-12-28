/** `?legislature=16` : ouvre une page sur cette législature, sans changer celle du sélecteur ailleurs. */
export const LEGISLATURE_PARAM = "legislature";

/** Ce lien, ouvert sur une législature donnée. */
export function withLegislature(path: string, legislature: number): string {
    const [page = "", anchor] = path.split("#");
    const separator = page.includes("?") ? "&" : "?";
    return `${page}${separator}${LEGISLATURE_PARAM}=${legislature}${anchor ? `#${anchor}` : ""}`;
}
