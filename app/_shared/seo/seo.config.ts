/**
 * Configuration SEO centrale : URL canonique du site, nom, description par défaut.
 * Utilisée par le layout racine, les `metadata`/`generateMetadata` de chaque page,
 * ainsi que par `robots.ts` et `sitemap.ts`.
 */

export const SITE_URL = "https://deputedex.fr";

export const SITE_NAME = "Députédex";

/** Nom de l'application installée sur l'écran d'accueil (sous l'icône, à l'installation). */
export const APP_NAME = "DéputéDex";

/**
 * Fond de l'application installée (manifest, barre d'état avant le chargement du thème).
 * Le manifest et les balises meta ne lisent pas les variables CSS : c'est la valeur
 * de --surface-2 dans le thème clair. Les icônes ont leur propre fond (rouge de la palette P2,
 * halo --p1-steel-4 derrière le logo) : les colonnes blanches du logo disparaîtraient sur du blanc.
 */
export const APP_BACKGROUND_COLOR = "#ffffff";

export const DEFAULT_TITLE = "Députédex — Base de données interactive des députés français";

export const DEFAULT_DESCRIPTION =
    "Explorez les données publiques de l'Assemblée nationale : députés, groupes parlementaires, scrutins et votes, dans une interface claire et neutre, mise à jour régulièrement.";

export const DEFAULT_KEYWORDS = [
    "Base de données",
    "Députés francais",
    "Assemblée nationale",
    "députés",
    "groupes parlementaires",
    "scrutins",
    "votes",
    "politique française",
    "parti politique",
    "Groupe politique",
    "open data",
    "RN",
    "Rassemblement National",
    "FN",
    "Front Nationnal",
    "DEM",
    "Les Démocrates",
    "DR",
    "Droite Républicaine",
    "LIOT",
    "Libertés, Indépendants, Outre-mer et Territoires",
    "UDR",
    "Union des droites pour la République",
    "UDDPLR",
    "RE",
    "Renaissance",
    "LREM",
    "La République en marche",
    "EPR",
    "Ensemble pour la République",
    "ECOLO-NUPES",
    "ECOS",
    "ECOLO",
    "GDR-NUPES",
    "HOR",
    "Horizons & Indépendants",
    "LFI-NUPES",
    "La France insoumise - NUPES",
    "LFI",
    "La France insoumise",
    "La NUPES",
    "LFI-NFP",
    "La France insoumise - NFP",
    "LR",
    "Les Républicains",
    "SOC",
    "Les socialistes",
    "SOC-NUPES",
    "Socialites - NUPES"
];
