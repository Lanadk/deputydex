import { compareGroupesGaucheDroite } from "@/app/domains/groupes/constants/groupe-ordre-hemicycle.constants";
import { getCanonicalGroupChartColor } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";

/** Décalage vertical stable d'un point dans sa rangée (même député, même place à chaque affichage). */
export function decalage(cle: string): number {
    let h = 0;
    for (const c of cle) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return (h % 1000) / 1000 - 0.5;
}

type PointNuage = { id: string; x: number; y: number; label: string };
type CategorieNuage<P> = { id: string; label: string; color: string; garder: (p: P) => boolean };

const SANS_GROUPE = "Sans groupe";

/**
 * Les deux jeux de couleurs d'un nuage de députés, au choix du lecteur : par
 * catégorie de la règle (`regle`, affiché d'abord) ou par groupe politique,
 * de la gauche vers la droite de l'hémicycle.
 */
export function couleursNuage<P extends { groupeCode: string | null }>(
    points: P[],
    point: (p: P) => PointNuage,
    regle: { label: string; categories: CategorieNuage<P>[] },
) {
    const parRegle = regle.categories.map(({ id, label, color, garder }) => ({ id, label, color, data: points.filter(garder).map(point) }));
    const groupe = (p: P) => p.groupeCode ?? SANS_GROUPE;
    const parGroupe = Array.from(new Set(points.map(groupe)))
        .sort(compareGroupesGaucheDroite)
        .map((code) => ({
            id: `groupe-${code}`,
            label: code,
            color: getCanonicalGroupChartColor(code === SANS_GROUPE ? null : code),
            data: points.filter((p) => groupe(p) === code).map(point),
        }));
    return {
        series: parRegle,
        colorings: [
            { id: "regle", label: regle.label, series: parRegle },
            { id: "groupe", label: "Groupe politique", series: parGroupe },
        ],
    };
}
