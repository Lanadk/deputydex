import { useMediaQuery } from "@/app/(ui)/component-library/_core/hooks/use-media-query";

/**
 * Seuils de Tailwind, en rem comme Tailwind : une media query compare au rem du navigateur,
 * et des px décaleraient le seuil quand l'utilisateur agrandit la police par défaut.
 * Paliers et règles d'usage : docs/10.MOBILE.md.
 */
export const MEDIA_QUERIES = {
    sm: "(min-width: 40rem)",
    lg: "(min-width: 64rem)",
    xl: "(min-width: 80rem)",
} as const;

export type Breakpoint = "phone" | "tablet" | "desktop";

/**
 * Palier courant de la fenêtre : téléphone sous `sm`, bureau à partir de `xl`, tablette entre les deux.
 * `null` côté serveur et pendant l'hydratation.
 * Réservé à ce que le CSS ne sait pas faire (options d'un graphique, colonnes d'une liste virtualisée) :
 * un composant de la bibliothèque s'adapte à son conteneur, avec les container queries.
 */
export function useBreakpoint(): Breakpoint | null {
    const atLeastSm = useMediaQuery(MEDIA_QUERIES.sm);
    const atLeastXl = useMediaQuery(MEDIA_QUERIES.xl);
    if (atLeastSm === null || atLeastXl === null) return null;
    if (!atLeastSm) return "phone";
    return atLeastXl ? "desktop" : "tablet";
}
