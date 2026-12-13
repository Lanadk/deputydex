import { compareGroupesGaucheDroite } from "@/app/domains/groupes/constants/groupe-ordre-hemicycle.constants";

export type GroupeHemicycle = { code: string; sieges: number; logo?: string | null };

/** Groupes ayant des sièges, de la gauche vers la droite de la salle. */
export function groupesGaucheDroite(groupes: GroupeHemicycle[]): GroupeHemicycle[] {
    return groupes.filter((g) => g.sieges > 0).sort((a, b) => compareGroupesGaucheDroite(a.code, b.code));
}

/** Les `n` groupes qui ont le plus de sièges, du plus grand au plus petit (à égalité : de la gauche vers la droite). */
export function plusGrandsGroupes(groupes: GroupeHemicycle[], n: number): GroupeHemicycle[] {
    return groupesGaucheDroite(groupes).sort((a, b) => b.sieges - a.sieges).slice(0, n);
}
