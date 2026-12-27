import {Armchair, BarChart3, BookOpenCheck, Component, Gauge, House, Layers, Grid3x3, HandHelping, MessageCircleMore, Database, Scale, GitPullRequest, Vote, Landmark, Trophy, Mic, Search} from "lucide-react";
import {DEV_PERF_ENABLED} from "@/app/_shared/dev-perf/dev-perf.config";
import {SITE_NAME} from "@/app/_shared/seo/seo.config";

/** Libellé du site, aussi celui du menu par défaut (aucune page active). */
export const SITE_LABEL = SITE_NAME;

// Ordre du menu : des personnes vers l'Assemblée (députés, salle, groupes, leurs votes),
// puis le contexte institutionnel (législatures) et les analyses transversales.
export const NAVITEMS = [
    {label: "Accueil", href: "/", icon: House, section: "principal"},
    {label: "Recherche", href: "/search", icon: Search, section: "principal"},
    {label: "Députés", href: "/deputes", icon: Grid3x3, section: "principal"},
    {label: "Hémicycle", href: "/hemicycle", icon: Armchair, section: "principal"},
    {label: "Groupes", href: "/groupes", icon: Layers, section: "principal"},
    {label: "Scrutins", href: "/scrutins", icon: Vote, section: "principal"},
    {label: "Débats publics", href: "/debats", icon: Mic, section: "principal"},
    {label: "Législatures", href: "/legislatures", icon: Landmark, section: "principal"},
    {label: "Classement", href: "/classement", icon: Trophy, section: "principal"},
    {label: "Statistiques", href: "/statistics", icon: BarChart3, section: "principal"},
    {label: "Data Sources", href: "/data-sources", icon: Database, section: "info"},
    {label: "Méthodologie", href: "/methodologie", icon: BookOpenCheck, section: "info"},
    {label: "About us", href: "/about-us", icon: MessageCircleMore, section: "info"},
    {label: "Contribuer", href: "/contribute", icon: GitPullRequest, section: "info"},
    {label: "Mentions légales", href: "/mentions-legales", icon: Scale, section: "legal-notice"},
    //{label: "Donations", href: "/donations", icon: HandHelping, section: "info"}, // TODO(#256) : page à remplir avant de l'afficher
    // Visible uniquement en dev : la route elle-même est bloquée en prod
    // par un notFound() côté serveur dans component-library/layout.tsx.
    ...(process.env.NODE_ENV !== "production"
        ? [{label: "Lib component", href: "/component-library", icon: Component, section: "component-library"}]
        : []),
    // Outil de perf : visible seulement avec NEXT_PUBLIC_DEV_PERF=true (la page
    // répond 404 sans), à côté de la component-library (même groupe d'outils de dev).
    ...(DEV_PERF_ENABLED
        ? [{label: "Performances", href: "/dev/perf", icon: Gauge, section: "component-library"}]
        : []),
];

/** L'accueil ("/") n'est actif que sur "/" : avec `startsWith`, il serait actif sur toutes les pages. */
export function isNavItemActive(href: string, pathname: string): boolean {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
