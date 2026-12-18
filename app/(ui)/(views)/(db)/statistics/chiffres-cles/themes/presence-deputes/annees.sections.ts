import { CalendarRange } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ChartConfig, RegistryEntry } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { pointsOf } from "@/app/(ui)/_shared/statistics/presence/presence-section.helpers";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { TOUTES_LEGISLATURES } from "@/app/_shared/statistics/perimetre-legislature";
import { F_PRESENCE_ANNEE_CIVILE, F_PRESENCE_ANNEE_MANDAT, F_PRESENCE_ANNEE_PARLEMENTAIRE } from "@/app/(ui)/_shared/statistics/presence/presence-formules";

const CHARTS = {
    "chart-presence-annee-parlementaire": {
        title: "Taux de présence moyen par année parlementaire (en %)",
        subtitle: "Toutes législatures — octobre → septembre, comme les sessions",
        theme: "presence",
        displayType: "line",
    },
    "chart-presence-annee-mandat": {
        title: "Taux de présence moyen par année de mandat (en %)",
        subtitle: "Chaque député depuis sa propre prise de fonction",
        theme: "presence",
        displayType: "bar",
    },
    "chart-presence-annee-civile": {
        title: "Jours de présence par mois, en moyenne, par année civile",
        subtitle: "Toutes législatures — janvier → décembre, une année entamée reste comparable",
        theme: "presence",
        displayType: "line",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const chart = makeRegistryHelper(CHARTS, "ChartConfig");

export const PRESENCE_ANNEES_SECTION = defineSection({
    id: "presence-annees",
    label: "Présence par année",
    icon: CalendarRange,
    description:
        "Années parlementaire (1er octobre → 30 septembre, comme les sessions) et civile : toutes législatures " +
        "confondues, une seule courbe. Une année coupée par un changement de législature est calculée sur l'année " +
        "entière (jours sommés), et un repère marque le début de chaque législature. Année de mandat : rang de " +
        "l'année dans le mandat de chaque député, depuis sa propre prise de fonction, sur la législature affichée. " +
        "Année civile : jours de présence (toutes sources, attendus ou non) divisés par les mois actifs (août exclu), " +
        "pour qu'une année entamée reste comparable à une année complète.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature }: ThemeParams) => {
        // Parlementaire et civile : toutes législatures (une année peut chevaucher deux législatures).
        // Mandat : par législature (pas de version combinée, voir la vue).
        const toutes = { filters: { legislature: TOUTES_LEGISLATURES } };
        const legislatureAffichee = { filters: { legislature: legislature } };
        const [parlementaire, mandat, civile] = await Promise.all([
            statisticsGateway.fetchStat("acteurs", "presence-moyenne-taux-annee-parlementaire", toutes),
            statisticsGateway.fetchStat("acteurs", "presence-moyenne-taux-annee-mandat", legislatureAffichee),
            statisticsGateway.fetchStat("acteurs", "presence-moyenne-jours-annee-civile", toutes),
        ]);
        return {
            "chart-presence-annee-parlementaire": { data: pointsOf(parlementaire), markers: parlementaire.markers },
            "chart-presence-annee-mandat": { data: pointsOf(mandat) },
            "chart-presence-annee-civile": { data: pointsOf(civile), markers: civile.markers },
        };
    },
    blocks: [
        { type: "chart", colSpan: 2, config: chart("chart-presence-annee-parlementaire"), formulas: [F_PRESENCE_ANNEE_PARLEMENTAIRE] },
        { type: "chart", colSpan: 2, config: chart("chart-presence-annee-mandat"), formulas: [F_PRESENCE_ANNEE_MANDAT] },
        { type: "chart", colSpan: 4, config: chart("chart-presence-annee-civile"), formulas: [F_PRESENCE_ANNEE_CIVILE] },
    ],
});
