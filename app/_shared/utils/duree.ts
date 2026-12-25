/** « 45 s », « 12 min », « 3 h 05 ». */
export function formatDuree(secondes: number): string {
    if (secondes < 60) return `${Math.round(secondes)} s`;
    const minutes = Math.round(secondes / 60);
    if (minutes < 60) return `${minutes} min`;
    return `${Math.floor(minutes / 60).toLocaleString("fr-FR")} h ${String(minutes % 60).padStart(2, "0")}`;
}
