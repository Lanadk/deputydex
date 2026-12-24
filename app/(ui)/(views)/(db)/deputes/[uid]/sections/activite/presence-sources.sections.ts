import { CalendarRange } from "lucide-react";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { lireStat, pointsOf, sansPrefixe, seriesOf } from "@/app/(ui)/_shared/statistics/presence/presence-section.helpers";
import { F_DEPUTE_ANNEE_MANDAT, F_DEPUTE_SOURCES } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence.formules";
import { statDepute } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/stat-depute";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, ChartConfig } from "@/app/(ui)/section-engine";
import type { DeputeParams } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/depute-params.types";

const CHARTS = {
    "chart-presence-sources": {
        title: "Jours de présence par source",
        subtitle: "Un même jour peut cumuler plusieurs sources",
        theme: "presence",
        displayType: "bar",
    },
    "chart-presence-annee-mandat": {
        title: "Jours de présence par mois, par année de mandat",
        subtitle: "Depuis sa prise de fonction dans la législature",
        theme: "presence",
        displayType: "bar",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const chart = makeRegistryHelper(CHARTS, "ChartConfig");

export const DEPUTE_PRESENCE_SOURCES_SECTION = defineSection({
    id: "presence-sources",
    label: "Présence : sources et années",
    icon: CalendarRange,
    description: "Ce qui atteste sa présence (vote, prise de parole, commission) et son rythme d'une année de mandat à l'autre",
    cols: 4,
    lazy: true,
    fetch: async ({ uid, legislature }: DeputeParams) => {
        const [sources, mandat] = await Promise.all([
            lireStat(statisticsGateway.fetchStat("acteurs", "presence-sources", statDepute(uid, legislature))),
            lireStat(statisticsGateway.fetchStat("acteurs", "presence-annee-mandat", statDepute(uid, legislature))),
        ]);
        return {
            "chart-presence-sources": {
                data: (seriesOf(sources)[0]?.items ?? []).map((i) => ({ label: sansPrefixe(i.label), value: i.value })),
            },
            "chart-presence-annee-mandat": { data: pointsOf(mandat).map((p) => ({ label: sansPrefixe(p.label), value: p.value })) },
        };
    },
    blocks: [
        { type: "chart", colSpan: 2, config: chart("chart-presence-sources"), formulas: [F_DEPUTE_SOURCES] },
        { type: "chart", colSpan: 2, config: chart("chart-presence-annee-mandat"), formulas: [F_DEPUTE_ANNEE_MANDAT] },
    ],
});
