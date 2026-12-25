import { MesuresParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";

/** Du plus grand nombre de mots au plus petit, puis de prises de parole. */
export function sortParMots<T extends MesuresParoleDTO>(lignes: readonly T[]): T[] {
    return [...lignes].sort((a, b) => b.mots - a.mots || b.prisesDeParole - a.prisesDeParole || a.camp.localeCompare(b.camp, "fr"));
}
