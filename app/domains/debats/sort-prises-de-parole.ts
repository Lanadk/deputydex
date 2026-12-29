import type { MesuresParoleDTO } from "@lanadk/deputydex-contracts";

/** Du plus grand nombre de prises de parole au plus petit, puis de mots. */
export function sortParPrisesDeParole<T extends MesuresParoleDTO>(lignes: readonly T[]): T[] {
    return [...lignes].sort((a, b) => b.prisesDeParole - a.prisesDeParole || b.mots - a.mots || a.camp.localeCompare(b.camp, "fr"));
}
