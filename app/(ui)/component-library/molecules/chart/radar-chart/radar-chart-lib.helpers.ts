/**
 * Sélection des séries affichées sur un radar : un clic ajoute ou retire une
 * série. Il reste toujours au moins une série (un radar vide ne dit rien), et
 * au-delà de `max` la plus ancienne sélection cède sa place à la nouvelle —
 * plus de 3-4 polygones superposés deviennent illisibles.
 */
export function toggleRadarSelection(selected: readonly string[], id: string, max: number): string[] {
    if (selected.includes(id)) {
        return selected.length > 1 ? selected.filter((s) => s !== id) : [...selected];
    }
    const next = [...selected, id];
    return next.length > Math.max(1, max) ? next.slice(next.length - Math.max(1, max)) : next;
}

/** Sélection initiale : les ids demandés qui existent, sinon la première série. */
export function initialRadarSelection(seriesIds: readonly string[], wanted: readonly string[] | undefined, max: number): string[] {
    const valid = (wanted ?? []).filter((id) => seriesIds.includes(id)).slice(0, Math.max(1, max));
    if (valid.length > 0) return valid;
    const [premiere] = seriesIds;
    return premiere !== undefined ? [premiere] : [];
}
