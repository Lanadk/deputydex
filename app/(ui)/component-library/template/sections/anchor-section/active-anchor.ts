/** `top` : position à l'écran ; `line` : hauteur à laquelle un clic amène ce titre. */
export type AnchorPosition = { id: string; top: number; line: number };

/** Marge sous la position d'arrivée d'un clic. */
const TOLERANCE = 24;

/**
 * Entrée de sommaire à surligner : le dernier titre arrivé en haut de l'écran,
 * `positions` étant dans l'ordre de la page. `AnchorSpacer` laisse assez de
 * place en bas pour que le dernier puisse y arriver.
 */
export function activeAnchor(positions: AnchorPosition[], current: string): string | undefined {
    const reached = positions.filter(({ top, line }) => top <= line + TOLERANCE);
    if (reached.length === 0) return positions[0]?.id;
    const lowest = Math.max(...reached.map(({ top }) => top));
    // Côte à côte : l'entrée déjà active le reste, sinon la première.
    const level = reached.filter(({ top }) => lowest - top < 2);
    return (level.find(({ id }) => id === current) ?? level[0])?.id;
}
