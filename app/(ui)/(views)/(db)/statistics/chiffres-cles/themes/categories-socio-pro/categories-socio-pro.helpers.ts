export type ProfessionItem = { label: string; value: number };

export function pct(value: number, total: number): number {
    return total > 0 ? Math.round((value / total) * 1000) / 10 : 0;
}
