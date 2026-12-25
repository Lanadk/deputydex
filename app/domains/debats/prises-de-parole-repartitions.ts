import { CAMP_GOUVERNEMENT, sigleCamp } from "@/app/domains/debats/camp";
import type { CampParoleDTO, OrateurParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";

/** Séries des graphiques de prise de parole, communes aux Chiffres clés et aux Statistiques avancées. */

type Serie = { label: string; value: number }[];

const serie = (camps: readonly CampParoleDTO[], valeur: (c: CampParoleDTO) => number): Serie =>
    camps.map((c) => ({ label: sigleCamp(c.camp), value: valeur(c) })).sort((a, b) => b.value - a.value);

/** En milliers : au-delà du million, l'axe d'un graphique tronque les nombres. */
export const milliersDeMotsParCamp = (camps: readonly CampParoleDTO[]) => serie(camps, (c) => Math.round(c.mots / 100) / 10);
export const prisesDeParoleParCamp = (camps: readonly CampParoleDTO[]) => serie(camps, (c) => c.prisesDeParole);
/** En heures, à une décimale. */
export const heuresParCamp = (camps: readonly CampParoleDTO[]) => serie(camps, (c) => Math.round((c.tempsSecondes ?? 0) / 360) / 10);

/** Les `nombre` orateurs au plus grand total ; `gouvernement` ne garde que les membres du Gouvernement. */
export function orateursEnTete(
    orateurs: readonly OrateurParoleDTO[],
    { valeur, nombre, gouvernement = false }: { valeur: (o: OrateurParoleDTO) => number; nombre: number; gouvernement?: boolean },
): Serie {
    return orateurs
        .filter((o) => !gouvernement || o.camp === CAMP_GOUVERNEMENT)
        .sort((a, b) => valeur(b) - valeur(a))
        .slice(0, nombre)
        .map((o) => ({ label: `${o.nom} (${sigleCamp(o.camp)})`, value: valeur(o) }));
}
