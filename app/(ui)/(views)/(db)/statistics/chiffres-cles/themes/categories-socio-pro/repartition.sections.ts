import { Briefcase } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ParagraphItem, RegistryEntry, CardConfig, ChartConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { maxBy, minBy } from "@/app/_shared/utils/max-by";
import { pct, ProfessionItem } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/categories-socio-pro/categories-socio-pro.helpers";

const CARDS = {
    "kpi-categorie-socio-pro-dominante": { displayType: "kpi-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;
const CHARTS = {
    "chart-categories-socio-pro-repartition": {
        title: "Répartition par catégorie socio-professionnelle",
        theme: "profession",
        displayType: "donut",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");
const NON_RENSEIGNEE = "Non renseignée";

type ProfessionsRecitData = { legislature: number; items: ProfessionItem[]; total: number };

/**
 * Récit dynamique — la catégorie dominante et la moins représentée, "Non
 * renseignée" exclue des deux extrêmes (ce n'est pas une vraie catégorie
 * professionnelle, juste une donnée manquante) mais mentionnée à part si
 * elle pèse significativement, pour ne pas cacher un vrai trou de données.
 * Les catégories "populaires" (agriculteurs, ouvriers, sans profession
 * déclarée) ont leur propre section dédiée avec des KPI (voir plus bas),
 * pas juste une ligne noyée dans ce texte.
 */
function buildProfessionsRecit(dto: ProfessionsRecitData | undefined): ParagraphItem[] {
    if (!dto || dto.items.length === 0) return [{ type: "text", content: "Données indisponibles pour l'instant." }];

    const items: ParagraphItem[] = [
        { type: "text", content: `Données pour la ${dto.legislature}ᵉ législature.` },
    ];

    const renseignees = dto.items.filter((i) => i.label !== NON_RENSEIGNEE);
    const nonRenseignee = dto.items.find((i) => i.label === NON_RENSEIGNEE);

    const plusRepresentee = maxBy(renseignees, (i) => i.value);
    if (plusRepresentee) {
        items.push({
            type: "highlight",
            content: `${plusRepresentee.label} est la catégorie la plus représentée, avec ${pct(plusRepresentee.value, dto.total)}% des député·es (${plusRepresentee.value}).`,
        });

        if (renseignees.length > 1) {
            const moinsRepresentee = minBy(renseignees, (i) => i.value);
            if (moinsRepresentee && moinsRepresentee.label !== plusRepresentee.label) {
                items.push({
                    type: "text",
                    content: `À l'inverse, ${moinsRepresentee.label} est la moins représentée, avec ${pct(moinsRepresentee.value, dto.total)}% (${moinsRepresentee.value}).`,
                });
            }
        }
    }

    if (nonRenseignee && nonRenseignee.value > 0) {
        items.push({
            type: "text",
            content: `La catégorie professionnelle n'est pas renseignée pour ${pct(nonRenseignee.value, dto.total)}% des député·es (${nonRenseignee.value}).`,
        });
    }

    return items;
}

export const REPARTITION_SECTION = defineSection({
        id: "categories-socio-pro-repartition",
        label: "Les catégories socio-professionnelles",
        icon: Briefcase,
        description: "Avant d'être élu·es, les député·es exerçaient des métiers très divers — certaines catégories socio-professionnelles sont nettement plus représentées que d'autres à l'Assemblée.",
        cols: 4,
        lazy: false,
        fetch: async ({ legislature: leg }: ThemeParams) => {
            const stat = await statisticsGateway.fetchStat("acteurs", "professions", { filters: { legislature: leg } });
            const items = stat.shape === "distribution" ? stat.items : [];
            const total = items.reduce((sum, i) => sum + i.value, 0);

            const renseignees = items.filter((i) => i.label !== NON_RENSEIGNEE);
            const dominante = maxBy(renseignees, (i) => i.value) ?? null;

            return {
                "profession-recit": { legislature: leg, items, total },
                "chart-categories-socio-pro-repartition": { data: items },
                "kpi-categorie-socio-pro-dominante": {
                    data: {
                        value: dominante ? `${pct(dominante.value, total)}%` : "—",
                        label: dominante ? `${dominante.label} — ${leg}ᵉ législature` : `Données indisponibles`,
                    },
                },
            };
        },
        blocks: [
            { type: "card", colSpan: 1, config: card("kpi-categorie-socio-pro-dominante") },
            { type: "chart", colSpan: 3, config: chart("chart-categories-socio-pro-repartition") },
            {
                type: "paragraph",
                colSpan: 4,
                dataId: "profession-recit",
                render: buildProfessionsRecit,
            },
        ],
});
