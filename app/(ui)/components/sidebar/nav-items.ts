import {Armchair, BarChart3, BookOpenCheck, FilePenLine, FolderOpen, Gauge, House, Layers, Grid3x3, HandHelping, MessageCircleMore, Database, Vote, Landmark, Trophy, Mic, Search} from "lucide-react";
import {DEV_PERF_ENABLED} from "@/app/_shared/dev-perf/dev-perf.config";
import {SITE_NAME} from "@/app/_shared/seo/seo.config";
import { METHODOLOGIE_VISIBLE } from "@/app/(ui)/components/methodologie/visibilite";
import { SEARCH_VISIBLE } from "@/app/(ui)/components/search/visibility";

/** Libellé du site, aussi celui du menu par défaut (aucune page active). */
export const SITE_LABEL = SITE_NAME;

// Ordre du menu : les personnes, puis la vie d'une loi (dossier, amendements, débats, vote),
// les analyses et le contexte. Un séparateur marque chaque changement de `section`.
export const NAVITEMS = [
    {label: "Accueil", href: "/", icon: House, section: "entry"},
    ...(SEARCH_VISIBLE
        ? [{label: "Recherche", href: "/search", icon: Search, section: "entry"}]
        : []),
    {label: "Députés", href: "/deputes", icon: Grid3x3, section: "people"},
    {label: "Groupes", href: "/groupes", icon: Layers, section: "people"},
    {label: "Hémicycle", href: "/hemicycle", icon: Armchair, section: "people"},
    {label: "Dossiers", href: "/dossiers", icon: FolderOpen, section: "work"},
    {label: "Amendements", href: "/amendements", icon: FilePenLine, section: "work"},
    {label: "Débats publics", href: "/debats", icon: Mic, section: "work"},
    {label: "Scrutins", href: "/scrutins", icon: Vote, section: "work"},
    {label: "Classement", href: "/classement", icon: Trophy, section: "analysis"},
    {label: "Statistiques", href: "/statistics", icon: BarChart3, section: "analysis"},
    {label: "Législatures", href: "/legislatures", icon: Landmark, section: "context"},
    {label: "Base de données", href: "/data-sources", icon: Database, section: "info"},
    ...(METHODOLOGIE_VISIBLE
        ? [{label: "Méthodologie", href: "/methodologie", icon: BookOpenCheck, section: "info"}]
        : []),
    {label: "À propos", href: "/about-us", icon: MessageCircleMore, section: "info"},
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
