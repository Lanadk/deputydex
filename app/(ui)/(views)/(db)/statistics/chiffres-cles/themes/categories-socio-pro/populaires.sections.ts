import { Users } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, CardConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { pct, ProfessionItem } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/categories-socio-pro/categories-socio-pro.helpers";

const CARDS = {
    "kpi-categorie-agriculteurs": { displayType: "kpi-card" },
    "kpi-categorie-ouvriers": { displayType: "kpi-card" },
    "kpi-categorie-cadres": { displayType: "kpi-card" },
    "kpi-categorie-fonctionnaires": { displayType: "kpi-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;
const card = makeRegistryHelper(CARDS, "CardConfig");

function findFamille(items: ProfessionItem[], label: string): ProfessionItem | undefined {
    return items.find((i) => i.label === label);
}

function kpiFromFamille(items: ProfessionItem[], total: number, legislature: number, label: string) {
    const item = findFamille(items, label);
    return {
        value: item ? `${pct(item.value, total)}%` : "0%",
        label: item ? `${label} (${item.value}) — ${legislature}ᵉ législature` : `${label} — ${legislature}ᵉ législature`,
    };
}

/**
 * "Fonctionnaires" n'est pas une famille à part dans `profession_famille`
 * (les agents publics sont répartis entre plusieurs familles selon leur
 * niveau de qualification) — seule `profession_categorie` (nomenclature
 * fine) le rend isolable, via les libellés contenant "fonction publique"
 * (ex: "Cadres administratifs et techniques de la fonction publique",
 * "Employés administratifs de la fonction publique, agents de service et
 * auxiliaires de santé").
 */
function kpiFonctionnaires(categorieItems: ProfessionItem[], total: number, legislature: number) {
    const value = categorieItems
        .filter((i) => i.label.includes("fonction publique"))
        .reduce((sum, i) => sum + i.value, 0);
    return {
        value: `${pct(value, total)}%`,
        label: `Fonctionnaires (${value}) — ${legislature}ᵉ législature`,
    };
}

export const POPULAIRES_SECTION = defineSection({
        id: "categories-socio-pro-populaires",
        label: "Les catégories populaires, en repère",
        icon: Users,
        description: "Agriculteurs et ouvriers d'un côté, cadres et fonctionnaires de l'autre — des repères souvent cités pour juger si l'Assemblée reflète la diversité sociale du pays, sous- comme sur-représentation.",
        cols: 4,
        lazy: false,
        fetch: async ({ legislature: leg }: ThemeParams) => {
            const [familleStat, categorieStat] = await Promise.all([
                statisticsGateway.fetchStat("acteurs", "professions-famille", { filters: { legislature: leg } }),
                statisticsGateway.fetchStat("acteurs", "professions", { filters: { legislature: leg } }),
            ]);
            const familleItems = familleStat.shape === "distribution" ? familleStat.items : [];
            const familleTotal = familleItems.reduce((sum, i) => sum + i.value, 0);
            const categorieItems = categorieStat.shape === "distribution" ? categorieStat.items : [];
            const categorieTotal = categorieItems.reduce((sum, i) => sum + i.value, 0);

            return {
                "kpi-categorie-agriculteurs": { data: kpiFromFamille(familleItems, familleTotal, leg, "Agriculteurs exploitants") },
                "kpi-categorie-ouvriers": { data: kpiFromFamille(familleItems, familleTotal, leg, "Ouvriers") },
                "kpi-categorie-cadres": { data: kpiFromFamille(familleItems, familleTotal, leg, "Cadres et professions intellectuelles supérieures") },
                "kpi-categorie-fonctionnaires": { data: kpiFonctionnaires(categorieItems, categorieTotal, leg) },
            };
        },
        blocks: [
            { type: "card", colSpan: 1, config: card("kpi-categorie-agriculteurs") },
            { type: "card", colSpan: 1, config: card("kpi-categorie-ouvriers") },
            { type: "card", colSpan: 1, config: card("kpi-categorie-cadres") },
            { type: "card", colSpan: 1, config: card("kpi-categorie-fonctionnaires") },
        ],
});
