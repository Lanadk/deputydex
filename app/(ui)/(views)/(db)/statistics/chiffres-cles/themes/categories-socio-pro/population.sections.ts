import { Scale } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { getPopulationFrancaiseProfessionFamillePct, getPopulationFrancaiseProfessionSource } from "@/app/domains/acteurs/constants/population-francaise-professions.constants";
import { pct } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/categories-socio-pro/categories-socio-pro.helpers";
/**
 * Table "comparaison Assemblée / population EN EMPLOI française" (pas
 * "population active", ni la population générale — voir
 * `POPULATION_FRANCAISE_PROFESSION_FAMILLE_PCT_BY_LEGISLATURE`, source Insee
 * enquête Emploi, un millésime par législature) : `pctPopulation` est `null`
 * pour une famille hors du périmètre de cette source (ex: Retraités,
 * structurellement hors population en emploi) ou pas encore renseignée — la
 * cellule affiche alors "Pas de donnée" plutôt qu'un chiffre inventé.
 */
type ProfessionPopulationTableRow = { famille: string; pctAssemblee: number; nbAssemblee: number; pctPopulation: number | null };

const TABLES = {
    "table-categories-socio-pro-population": {
        columns: [
            { id: "famille", header: "Famille socio-professionnelle", align: "left", cell: (r: ProfessionPopulationTableRow) => r.famille },
            { id: "assemblee", header: "% à l'Assemblée", align: "center", cell: (r: ProfessionPopulationTableRow) => `${r.pctAssemblee}% (${r.nbAssemblee})` },
            { id: "population", header: "% population en emploi française", align: "center", cell: (r: ProfessionPopulationTableRow) => (r.pctPopulation != null ? `${r.pctPopulation}%` : "Pas de donnée") },
        ],
        getRowKey: (r: ProfessionPopulationTableRow) => r.famille,
    } satisfies RegistryEntry<TableConfig<ProfessionPopulationTableRow>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const table = makeRegistryHelper(TABLES, "TableConfig");

export const POPULATION_SECTION = defineSection({
        id: "categories-socio-pro-population",
        label: "Face à la population en emploi française",
        icon: Scale,
        description: "La composition socio-professionnelle de l'Assemblée, comparée à celle de la population EN EMPLOI française (Insee, enquête Emploi — un millésime par législature) — \"Pas de donnée\" pour une famille hors du périmètre de cette source (ex: retraités, structurellement hors population en emploi) ou pas encore renseignée.",
        cols: 4,
        lazy: false,
        fetch: async ({ legislature: leg }: ThemeParams) => {
            const stat = await statisticsGateway.fetchStat("acteurs", "professions-famille", { filters: { legislature: leg } });
            const items = stat.shape === "distribution" ? stat.items : [];
            const total = items.reduce((sum, i) => sum + i.value, 0);

            const tableRows: ProfessionPopulationTableRow[] = items.map((item) => ({
                famille: item.label,
                pctAssemblee: pct(item.value, total),
                nbAssemblee: item.value,
                pctPopulation: getPopulationFrancaiseProfessionFamillePct(leg, item.label),
            }));

            return {
                "table-categories-socio-pro-population": tableRows,
                "population-source": { legislature: leg },
            };
        },
        blocks: [
            {
                type: "table",
                colSpan: 4,
                ...table("table-categories-socio-pro-population"),
                title: "Assemblée vs population en emploi française, par famille socio-professionnelle",
                export: {
                    filenameBase: "categories-socio-pro-population-emploi",
                    csvColumns: [
                        { header: "Famille", value: (r) => r.famille },
                        { header: "% à l'Assemblée", value: (r) => `${r.pctAssemblee}%` },
                        { header: "Nombre à l'Assemblée", value: (r) => r.nbAssemblee },
                        { header: "% population en emploi française", value: (r) => (r.pctPopulation != null ? `${r.pctPopulation}%` : "Pas de donnée") },
                    ],
                },
            },
            {
                type: "paragraph",
                colSpan: 4,
                dataId: "population-source",
                render: (data) => {
                    const source = data ? getPopulationFrancaiseProfessionSource(data.legislature) : null;
                    if (!source) return [{ type: "text", content: "Source à venir pour cette législature." }];
                    return [{ type: "source", label: source.label, href: source.href }];
                },
            },
        ],
});
