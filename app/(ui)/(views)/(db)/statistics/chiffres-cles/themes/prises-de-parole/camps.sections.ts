import { Mic } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ChartConfig, ParagraphItem, RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { colonnesCamps } from "@/app/(ui)/components/debats/prises-de-parole/colonnes";
import { libelleCamp } from "@/app/(ui)/components/debats/prises-de-parole/camps";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { debatsGateway } from "@/app/(ui)/gateways/debats/debats.gateway";
import { sigleCamp } from "@/app/domains/debats/camp";
import { milliersDeMotsParCamp, prisesDeParoleParCamp } from "@/app/domains/debats/prises-de-parole-repartitions";
import type { CampParoleDTO, PrisesDeParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";

const CHARTS = {
    "chart-paroles-mots": { title: TITRES_GRAPHIQUES["mots-par-camp"], subtitle: "En milliers de mots", theme: "debats", displayType: "bar", variant: "parliament-group" },
    "chart-paroles-prises": { title: TITRES_GRAPHIQUES["prises-de-parole-par-camp"], theme: "debats", displayType: "bar", variant: "parliament-group" },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const TABLES = {
    "table-paroles-camps": {
        columns: colonnesCamps(),
        getRowKey: (r: CampParoleDTO) => r.camp,
        pagination: { pageSize: 20 },
        filter: {
            sortOptions: [
                { id: "prises", label: "Le plus de prises de parole", field: "prisesDeParole", direction: "desc" },
                { id: "mots", label: "Le plus de mots", field: "mots", direction: "desc" },
                { id: "orateurs", label: "Le plus d'orateurs", field: "orateurs", direction: "desc" },
            ],
            filterFields: [],
            applyMode: "auto",
        },
    } satisfies RegistryEntry<TableConfig<CampParoleDTO>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const chart = makeRegistryHelper(CHARTS, "ChartConfig");
const table = makeRegistryHelper(TABLES, "TableConfig");

export function buildParolesRecit(dto: PrisesDeParoleDTO | undefined): ParagraphItem[] {
    const [premier] = dto?.camps ?? [];
    if (!dto || !premier) return [{ type: "text", content: "Données indisponibles pour l'instant." }];
    const prises = dto.camps.reduce((total, c) => total + c.prisesDeParole, 0);
    const part = Math.round((100 * premier.prisesDeParole) / prises);
    const items: ParagraphItem[] = [
        {
            type: "text",
            content: `${prises.toLocaleString("fr-FR")} prises de parole en séance publique, hors interruptions et ` +
                "présidence de séance.",
        },
        { type: "highlight", content: `Le camp qui prend le plus souvent la parole : ${libelleCamp(premier.camp)}, avec ${part} % des prises de parole.` },
    ];
    return items;
}

export const PAROLES_CAMPS_SECTION = defineSection({
    id: "paroles-camps",
    label: "La parole par groupe et pour le Gouvernement",
    icon: Mic,
    description:
        "Qui parle en séance publique, et combien : prises de parole et mots de chaque groupe politique " +
        "et du Gouvernement. Un député qui devient ministre est compté au Gouvernement à partir de ce moment.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature, typeDebat }: ThemeParams) => {
        const dto = await debatsGateway.getPrisesDeParole(legislature, typeDebat);
        return {
            "paroles-recit": dto,
            "chart-paroles-mots": { data: milliersDeMotsParCamp(dto.camps) },
            "chart-paroles-prises": { data: prisesDeParoleParCamp(dto.camps) },
            "table-paroles-camps": dto.camps,
        };
    },
    blocks: [
        { type: "paragraph", colSpan: 4, dataId: "paroles-recit", render: buildParolesRecit },
        { type: "chart", colSpan: 4, config: chart("chart-paroles-prises"), comprendre: "prises-de-parole-par-camp" },
        { type: "chart", colSpan: 4, config: chart("chart-paroles-mots"), comprendre: "mots-par-camp" },
        {
            type: "table",
            colSpan: 4,
            ...table("table-paroles-camps"),
            title: "Tous les camps",
            subtitle: "Orateurs, prises de parole et mots",
            export: {
                filenameBase: "prises-de-parole-camps",
                csvColumns: [
                    { header: "Camp", value: (r) => sigleCamp(r.camp) },
                    { header: "Orateurs", value: (r) => r.orateurs },
                    { header: "Prises de parole", value: (r) => r.prisesDeParole },
                    { header: "Mots", value: (r) => r.mots },
                ],
            },
        },
    ],
});
