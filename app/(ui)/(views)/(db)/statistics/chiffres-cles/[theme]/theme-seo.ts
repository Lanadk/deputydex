import { buildBreadcrumbJsonLd } from "@/app/_shared/seo/json-ld";
import { SITE_NAME, SITE_URL } from "@/app/_shared/seo/seo.config";
import type { KeyFigureTheme } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes.registry";

export function themePath(slug: string): string {
    return `/statistics/chiffres-cles/${slug}`;
}

/**
 * Jeu de données (`Dataset`) d'un thème « Chiffres clés ». Un thème sans section affiche seulement
 * « Bientôt disponible » : il n'y a alors aucune donnée à décrire.
 */
export function buildThemeJsonLd(theme: KeyFigureTheme): Record<string, unknown> | null {
    if (theme.sections.length === 0) return null;
    const url = `${SITE_URL}${themePath(theme.slug)}`;
    return {
        "@context": "https://schema.org",
        "@type": "Dataset",
        "@id": `${url}#dataset`,
        name: `${theme.title} — Chiffres clés`,
        description: theme.teaser,
        url,
        inLanguage: "fr-FR",
        isAccessibleForFree: true,
        creator: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        isBasedOn: {
            "@type": "Dataset",
            name: "Données ouvertes de l'Assemblée nationale",
            url: "https://data.assemblee-nationale.fr/",
        },
    };
}

export function buildThemeBreadcrumbJsonLd(theme: KeyFigureTheme): Record<string, unknown> {
    return buildBreadcrumbJsonLd([
        { name: "Accueil", path: "/" },
        { name: "Statistiques", path: "/statistics" },
        { name: "Chiffres clés", path: "/statistics/chiffres-cles" },
        { name: theme.title, path: themePath(theme.slug) },
    ]);
}
