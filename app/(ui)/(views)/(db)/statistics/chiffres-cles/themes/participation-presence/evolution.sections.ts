import { TrendingUp } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ChartConfig, RegistryEntry } from "@/app/(ui)/section-engine";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { F_PARTICIPATION_ASSEMBLEE } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/participation-presence/participation-presence.formules";

const CHARTS = {
    "chart-participation-evolution-assemblee": {
        title: "Évolution du taux de participation aux scrutins",
        subtitle: "Toutes législatures confondues",
        theme: "participation",
        displayType: "line",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const chart = makeRegistryHelper(CHARTS, "ChartConfig");

export const PARTICIPATION_EVOLUTION_SECTION = defineSection({
    id: "participation-presence-evolution",
    label: "Évolution de la participation, tous groupes confondus",
    icon: TrendingUp,
    description: "Le taux de participation aux scrutins n'est pas figé — il varie au fil des mois, et d'une " +
        "législature à l'autre. Vue d'ensemble ici : pour chaque scrutin, part de député·es " +
        "votants (pour/contre/abstention) parmi l'ensemble votants + non-votants — puis moyenne simple " +
        "de ce taux sur tous les scrutins du mois, tous groupes et toutes législatures confondus " +
        "(chaque scrutin compte pour 1, sans distinction de groupe — contrairement au classement par " +
        "groupe juste au-dessus, qui pondère par l'éligibilité de chaque groupe).",
    cols: 4,
    lazy: false,
    fetch: async () => {
        const stat = await statisticsGateway.fetchStat("scrutins", "participation", {});
        const points = stat.shape === "timeseries" ? stat.points : [];

        return {
            "chart-participation-evolution-assemblee": { data: points },
        };
    },
    blocks: [
        { type: "chart", colSpan: 4, config: chart("chart-participation-evolution-assemblee"), formulas: [F_PARTICIPATION_ASSEMBLEE] },
    ],
});
