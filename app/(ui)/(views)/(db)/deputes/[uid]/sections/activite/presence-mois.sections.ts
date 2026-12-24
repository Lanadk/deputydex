import { TrendingUp } from "lucide-react";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { lireStat, pointsOf } from "@/app/(ui)/_shared/statistics/presence/presence-section.helpers";
import { F_DEPUTE_JOURS_MOIS, F_DEPUTE_TAUX_MOIS } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence.formules";
import { statDepute } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/stat-depute";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, ChartConfig } from "@/app/(ui)/section-engine";
import type { DeputeParams } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/depute-params.types";

const CHARTS = {
    "chart-presence-evolution": {
        title: "Taux de présence, mois par mois (en %)",
        theme: "presence",
        displayType: "line",
    },
    "chart-presence-jours-mensuels": {
        title: "Jours de présence par mois",
        subtitle: "Toutes sources : vote, prise de parole, commission",
        theme: "presence",
        displayType: "bar",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const chart = makeRegistryHelper(CHARTS, "ChartConfig");

export const DEPUTE_PRESENCE_MOIS_SECTION = defineSection({
    id: "presence-mois",
    label: "Présence : mois par mois",
    icon: TrendingUp,
    description: "Taux de présence et jours de présence, mois après mois, sur cette législature",
    cols: 4,
    lazy: true,
    fetch: async ({ uid, legislature }: DeputeParams) => {
        const [evolution, jours] = await Promise.all([
            lireStat(statisticsGateway.fetchStat("acteurs", "presence", statDepute(uid, legislature))),
            lireStat(statisticsGateway.fetchStat("acteurs", "presence-jours-mensuels", statDepute(uid, legislature))),
        ]);
        return {
            "chart-presence-evolution": { data: pointsOf(evolution) },
            "chart-presence-jours-mensuels": { data: pointsOf(jours) },
        };
    },
    blocks: [
        { type: "chart", colSpan: 2, config: chart("chart-presence-evolution"), formulas: [F_DEPUTE_TAUX_MOIS] },
        { type: "chart", colSpan: 2, config: chart("chart-presence-jours-mensuels"), formulas: [F_DEPUTE_JOURS_MOIS] },
    ],
});
