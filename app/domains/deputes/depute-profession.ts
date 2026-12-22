/**
 * Libellé de profession tel qu'on l'affiche : la source le préfixe du code de catégorie
 * socioprofessionnelle (« (34) - Avocat »), qui ne dit rien au lecteur.
 */
export function professionAffichee(libelle: string | null): string | null {
    const propre = libelle?.replace(/^\(\d+\)\s*-\s*/, "").trim();
    return propre ? propre : null;
}