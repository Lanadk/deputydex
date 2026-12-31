import {Armchair, BarChart3, BookOpenCheck, FilePenLine, FolderOpen, Gauge, House, Layers, Grid3x3, HandHelping, MessageCircleMore, Database, Scale, Vote, Landmark, Trophy, Mic, Search} from "lucide-react";
import {DEV_PERF_ENABLED} from "@/app/_shared/dev-perf/dev-perf.config";
import {SITE_NAME} from "@/app/_shared/seo/seo.config";
import { METHODOLOGIE_VISIBLE } from "@/app/(ui)/components/methodologie/visibilite";
import { SEARCH_VISIBLE } from "@/app/(ui)/components/search/visibility";

/** Libellé du site, aussi celui du menu par défaut (aucune page active). */
export const SITE_LABEL = SITE_NAME;

// Ordre du menu : des personnes vers l'Assemblée (députés, salle, groupes, leurs votes),
// puis le contexte institutionnel (législatures) et les analyses transversales.
export const NAVITEMS = [
    {label: "Accueil", href: "/", icon: House, section: "principal"},
    ...(SEARCH_VISIBLE
        ? [{label: "Recherche", href: "/search", icon: Search, section: "principal"}]
        : []),
    {label: "Députés", href: "/deputes", icon: Grid3x3, section: "principal"},
    {label: "Hémicycle", href: "/hemicycle", icon: Armchair, section: "principal"},
    {label: "Groupes", href: "/groupes", icon: Layers, section: "principal"},
    {label: "Scrutins", href: "/scrutins", icon: Vote, section: "principal"},
    {label: "Dossiers", href: "/dossiers", icon: FolderOpen, section: "principal"},
    {label: "Amendements", href: "/amendements", icon: FilePenLine, section: "principal"},
    {label: "Débats publics", href: "/debats", icon: Mic, section: "principal"},
    {label: "Législatures", href: "/legislatures", icon: Landmark, section: "principal"},
    {label: "Classement", href: "/classement", icon: Trophy, section: "principal"},
    {label: "Statistiques", href: "/statistics", icon: BarChart3, section: "principal"},
    {label: "Data Sources", href: "/data-sources", icon: Database, section: "info"},
    ...(METHODOLOGIE_VISIBLE
        ? [{label: "Méthodologie", href: "/methodologie", icon: BookOpenCheck, section: "info"}]
        : []),
    {label: "About us", href: "/about-us", icon: MessageCircleMore, section: "info"},
    {label: "Mentions légales", href: "/mentions-legales", icon: Scale, section: "legal-notice"},
    //{label: "Donations", href: "/donations", icon: HandHelping, section: "info"}, // TODO(#256) : page à remplir avant de l'afficher
    // Outil de perf : visible seulement avec NEXT_PUBLIC_DEV_PERF=true (la page
    // répond 404 sans).
    ...(DEV_PERF_ENABLED
        ? [{label: "Performances", href: "/dev/perf", icon: Gauge, section: "dev"}]
        : []),
];

/** L'accueil ("/") n'est actif que sur "/" : avec `startsWith`, il serait actif sur toutes les pages. */
export function isNavItemActive(href: string, pathname: string): boolean {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
