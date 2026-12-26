import { Venus } from "lucide-react";
import { defineSection } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { makeRegistryHelper } from "@/app/(ui)/section-engine";
import { legislaturesGateway } from "@/app/(ui)/gateways/legislatures/legislatures.gateway";
import { LegislaturePariteMensuelleDTO } from "@/app/domains/legislatures/dto/legislature-parite-mensuelle.dto";
import { formatNombreFr, VALEUR_ABSENTE } from "@/app/_shared/utils/number";
import type { RegistryEntry, CardConfig, ChartConfig } from "@/app/(ui)/section-engine";

const CARDS = {
    "kpi-femmes-part-actuelle": { displayType: "kpi-card" },
    "kpi-femmes-part-moyenne": { displayType: "kpi-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    "chart-femmes-repartition-actuelle": {
        title: "Femmes et hommes à l'Assemblée",
        subtitle: "À la fin de la législature, ou aujourd'hui pour celle en cours",
        theme: "parity",
        displayType: "donut",
    },
    "chart-femmes-evolution-legislatures": {
        title: "D'une législature à l'autre (% de femmes)",
        subtitle: "À la fin de chaque législature terminée, aujourd'hui pour celle en cours",
        theme: "parity",
        displayType: "line",
    },
    "chart-femmes-evolution-legislature": {
        title: "La part des femmes au fil de la législature (%)",
        subtitle: "Au premier jour, au 1er de chaque mois et au dernier jour",
        theme: "parity",
        displayType: "line",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");
function pctFemmes(items: { label: string; value: number }[]): number {
    const hommes = items.find((i) => i.label === "Hommes")?.value ?? 0;
    const femmes = items.find((i) => i.label === "Femmes")?.value ?? 0;
    const total = hommes + femmes;
    return total > 0 ? Math.round((femmes / total) * 1000) / 10 : 0;
}

const formatPercent = (value: number) => `${formatNombreFr(value, { max: 1 })} %`;

/** Les points de la courbe, étiquetés « juin 2017 ». */
export function toParitePoints(parite: LegislaturePariteMensuelleDTO | null): { label: string; value: number }[] {
    return (parite?.points ?? []).map((point) => ({
        label: new Date(point.date).toLocaleDateString("fr-FR", { month: "short", year: "numeric", timeZone: "UTC" }),
        value: point.percent,
    }));
}

export const FEMMES_ASSEMBLEE_VUE_ENSEMBLE_SECTION = defineSection({
    id: "femmes-assemblee-vue-ensemble",
    label: "Les femmes à l'Assemblée nationale",
    icon: Venus,
    description:
        "La parité à l'Assemblée nationale n'a jamais été atteinte : la part de femmes élues varie fortement " +
        "d'une législature à l'autre. " +
        "Taux de féminisation = nombre de député·es femmes / (femmes + hommes) × 100 — calculé sur l'ensemble " +
        "des député·es en mandat à la fin de la législature (aujourd'hui pour celle en cours). La moyenne porte sur " +
        "toute la législature : chaque député·e y compte au prorata du temps passé, à partir de sa prise de fonction.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature: leg }: ThemeParams) => {
        const [repartition, evolution, parite] = await Promise.all([
            statisticsGateway.fetchStat("acteurs", "parite", { filters: { legislature: leg } }),
            statisticsGateway.fetchStat("legislatures", "parite", {}),
            legislaturesGateway.getPariteMensuelle(leg),
        ]);

        const items = repartition.shape === "distribution" ? repartition.items : [];
        const points = evolution.shape === "timeseries" ? evolution.points : [];

        return {
            "kpi-femmes-part-actuelle": {
                // Le chiffre seul ne dit jamais de quelle législature il parle —
                // voir StatViewer.contextLabel (mode avancé), même principe ici.
                data: {
                    label: parite?.isOver
                        ? `de femmes députées à la fin de la ${leg}ᵉ législature`
                        : `de femmes députées — ${leg}ᵉ législature`,
                    value: formatPercent(pctFemmes(items)),
                },
            },
            "kpi-femmes-part-moyenne": {
                data: {
                    label: `de femmes en moyenne sur la ${leg}ᵉ législature${parite && !parite.isOver ? ", à ce jour" : ""}`,
                    value: parite ? formatPercent(parite.averagePercent) : VALEUR_ABSENTE,
                },
            },
            "chart-femmes-evolution-legislature": { data: toParitePoints(parite) },
            "chart-femmes-repartition-actuelle": { data: items },
            "chart-femmes-evolution-legislatures": { data: points },
        };
    },
    blocks: [
        {
            type: "paragraph",
            colSpan: 4,
            items: [
                {
                    type: "text",
                    content:
                        "Depuis l'instauration de la parité intégrale des candidatures (lois de 2000 et 2007), " +
                        "la part de femmes élues à l'Assemblée nationale a progressé de façon irrégulière — " +
                        "chaque législature reste un scrutin majoritaire, pas un scrutin de liste, ce qui limite " +
                        "l'effet mécanique des obligations de parité des candidatures.",
                },
            ],
        },
        { type: "card", colSpan: 2, config: card("kpi-femmes-part-actuelle") },
        { type: "card", colSpan: 2, config: card("kpi-femmes-part-moyenne") },
        { type: "chart", colSpan: 4, config: chart("chart-femmes-repartition-actuelle") },
        { type: "chart", colSpan: 4, config: chart("chart-femmes-evolution-legislature") },
        { type: "chart", colSpan: 4, config: chart("chart-femmes-evolution-legislatures") },
    ],
});
