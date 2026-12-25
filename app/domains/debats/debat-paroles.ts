import { CAMP_GOUVERNEMENT } from "@/app/domains/debats/camp";
import { nomOrateur } from "@/app/domains/debats/orateur-nom";
import type { ParoleDTO } from "@/app/domains/debats/dto/debats.dto";
import { normalizeForSearch } from "@/app/_shared/utils/string";

export { CAMP_GOUVERNEMENT };

/** Camp d'une parole : le Gouvernement, ou le code du groupe de son député. */
export const campDe = (parole: ParoleDTO) => (parole.gouvernement ? CAMP_GOUVERNEMENT : parole.groupeCode);

const uniques = (valeurs: (string | null)[]) => [...new Set(valeurs.flatMap((v) => v ?? []))];

export const rubriquesDe = (paroles: ParoleDTO[]) => uniques(paroles.map((p) => p.rubrique));
export const campsDe = (paroles: ParoleDTO[]) => uniques(paroles.map(campDe));
export const orateursDe = (paroles: ParoleDTO[]) =>
    uniques(paroles.map((p) => nomOrateur(p.orateur))).sort((a, b) => a.localeCompare(b, "fr"));

export type CritèresParoles = { rubrique: string | null; camp: string | null; orateur: string | null };

export function filtrerParoles(paroles: ParoleDTO[], { rubrique, camp, orateur }: CritèresParoles): ParoleDTO[] {
    return paroles.filter((p) =>
        (rubrique === null || p.rubrique === rubrique)
        && (camp === null || campDe(p) === camp)
        && (orateur === null || nomOrateur(p.orateur) === orateur));
}

/** Nombre de prises de parole contenant le mot ; null sans recherche. */
export function compterParolesAvec(paroles: ParoleDTO[], mot: string): number | null {
    const aiguille = normalizeForSearch(mot);
    return aiguille ? paroles.filter((p) => normalizeForSearch(p.texte).includes(aiguille)).length : null;
}

/** Prises de parole par camp, du plus présent au moins présent ; au-delà de `max`, réunies dans `autres`. */
export function repartirParCamp(paroles: ParoleDTO[], max: number) {
    const comptes = new Map<string, number>();
    for (const camp of paroles.flatMap((p) => campDe(p) ?? [])) comptes.set(camp, (comptes.get(camp) ?? 0) + 1);
    const tries = [...comptes].map(([camp, total]) => ({ camp, total })).sort((a, b) => b.total - a.total);
    return { camps: tries.slice(0, max), autres: tries.slice(max).reduce((somme, c) => somme + c.total, 0) };
}
