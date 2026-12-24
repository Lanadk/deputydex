export type AnchorPosition = { id: string; top: number };

type ScrollState = {
    viewport: number;
    /** Distance déjà défilée et restant à défiler. */
    scrolled: number;
    remaining: number;
    current: string;
};

/**
 * Entrée de sommaire à surligner : la dernière passée sous la ligne de lecture
 * (30 % de l'écran), `positions` étant dans l'ordre de la page. En fin de page
 * la ligne descend jusqu'au bas de l'écran, sinon les dernières entrées, qui ne
 * peuvent plus monter, ne seraient jamais choisies.
 */
export function activeAnchor(positions: AnchorPosition[], { viewport, scrolled, remaining, current }: ScrollState): string | undefined {
    const reading = viewport * 0.3;
    const endShift = Math.min(Math.max(0, viewport - reading - remaining), Math.max(0, scrolled));
    const reached = positions.filter(({ top }) => top <= reading + endShift);
    if (reached.length === 0) return positions[0]?.id;
    const lowest = Math.max(...reached.map(({ top }) => top));
    // Côte à côte : l'entrée déjà active le reste, sinon la première.
    const level = reached.filter(({ top }) => lowest - top < 2);
    return (level.find(({ id }) => id === current) ?? level[0])?.id;
}
