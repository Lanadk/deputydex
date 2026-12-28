import { Users, Vote, ClipboardList, CalendarDays } from "lucide-react";
import { MdOutlineGroups2 } from "react-icons/md";
import type { StatDescriptor } from "@/app/domains/statistics/stat-descriptor.types";
import type { StatDefinition } from "@/app/(ui)/_shared/statistics/catalog/stat-definition.types";
import { STAT_DISPLAY } from "@/app/(ui)/_shared/statistics/catalog/stat-display.registry";
import { StatDomainModule } from "@/app/(ui)/_shared/statistics/catalog/stats-domain.types";
import { ACTEURS_STATS } from "@/app/domains/statistics/references/acteurs.stats";
import { GROUPES_STATS } from "@/app/domains/statistics/references/groupes.stats";
import { VOTES_STATS } from "@/app/domains/statistics/references/votes.stats";
import { SCRUTINS_STATS } from "@/app/domains/statistics/references/scrutins.stats";
import { LEGISLATURES_STATS } from "@/app/domains/statistics/references/legislatures.stats";

const withDisplay = (stats: StatDescriptor[]): StatDefinition[] => stats.map((stat) => ({ ...stat, ...STAT_DISPLAY[stat.id] }));

/**
 * Catalogue global : agrège les stats des 5 domaines (`app/domains/statistics/references`)
 * et leur affichage (`STAT_DISPLAY`) en un seul espace
 * de recherche/comparaison. C'est le SEUL point d'entrée pour parcourir
 * "toutes les stats" — la page Statistiques ne doit jamais importer un
 * registry de domaine directement.
 */
export const STATS_CATALOG: StatDomainModule[] = [
    { id: "acteurs", label: "Députés", icon: Users, stats: withDisplay(ACTEURS_STATS) },
    { id: "groupes", label: "Groupes parlementaires", icon: MdOutlineGroups2, stats: withDisplay(GROUPES_STATS) },
    { id: "votes", label: "Votes", icon: Vote, stats: withDisplay(VOTES_STATS) },
    { id: "scrutins", label: "Scrutins", icon: ClipboardList, stats: withDisplay(SCRUTINS_STATS) },
    { id: "legislatures", label: "Législatures", icon: CalendarDays, stats: withDisplay(LEGISLATURES_STATS) },
];
