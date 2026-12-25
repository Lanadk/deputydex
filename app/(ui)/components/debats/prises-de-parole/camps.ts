import { getCanonicalGroupTheme, getGroupFullLabel } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import { CAMP_AUTRES, CAMP_GOUVERNEMENT } from "@/app/domains/debats/camp";

export function libelleCamp(camp: string): string {
    if (camp === CAMP_GOUVERNEMENT) return "Gouvernement";
    if (camp === CAMP_AUTRES) return "Autres intervenants";
    return getGroupFullLabel(camp);
}

export function couleurCamp(camp: string): string {
    if (camp === CAMP_GOUVERNEMENT) return "var(--message-envoye)";
    if (camp === CAMP_AUTRES) return "var(--p1-steel-2)";
    return getCanonicalGroupTheme(camp).chart;
}

/**
 * Les segments d'une barre de répartition, au plus `max` camps détaillés : le
 * Gouvernement en fait toujours partie, les suivants sont réunis.
 */
export function segmentsCamps<T extends { camp: string }>(camps: readonly T[], valeur: (c: T) => number, max: number) {
    const tries = [...camps].sort((a, b) => valeur(b) - valeur(a));
    const detailles = tries.slice(0, max);
    const gouvernement = tries.slice(max).find((c) => c.camp === CAMP_GOUVERNEMENT);
    if (gouvernement) detailles.splice(max - 1, 1, gouvernement);
    const reste = tries.filter((c) => !detailles.includes(c)).reduce((somme, c) => somme + valeur(c), 0);
    const segments = detailles.map((c) => ({ id: c.camp, label: libelleCamp(c.camp), value: valeur(c), color: couleurCamp(c.camp) }));
    return reste > 0 ? [...segments, { id: "reste", label: "Autres", value: reste, color: "var(--p1-steel-2)" }] : segments;
}
