import { Mic } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ChartConfig, ParagraphItem, RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { colonnesCamps } from "@/app/(ui)/components/debats/prises-de-parole/colonnes";
import { libelleCamp } from "@/app/(ui)/components/debats/prises-de-parole/camps";
import { debatsGateway } from "@/app/(ui)/gateways/debats/debats.gateway";
import { sigleCamp } from "@/app/domains/debats/camp";
import { heuresParCamp, milliersDeMotsParCamp, prisesDeParoleParCamp } from "@/app/domains/debats/prises-de-parole-repartitions";
import type { CampParoleDTO, PrisesDeParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";

const CHARTS = {
    "chart-paroles-mots": { title: "Mots prononcés par camp", subtitle: "En milliers de mots", theme: "debats", displayType: "bar", variant: "parliament-group" },
    "chart-paroles-prises": { title: "Prises de parole par camp", theme: "debats", displayType: "bar", variant: "parliament-group" },
    "chart-paroles-temps": {
        title: "Temps de parole estimé par camp",
        subtitle: "En heures, d'après la vidéo des séances",
        theme: "debats",
        displayType: "bar",
        variant: "parliament-group",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const TABLES = {
    "table-paroles-camps": {
        columns: colonnesCamps(true),
        getRowKey: (r: CampParoleDTO) => r.camp,
        pagination: { pageSize: 20 },
        filter: {
            sortOptions: [
                { id: "mots", label: "Le plus de mots", field: "mots", direction: "desc" },
                { id: "prises", label: "Le plus de prises de parole", field: "prisesDeParole", direction: "desc" },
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
    const mots = dto.camps.reduce((total, c) => total + c.mots, 0);
    const part = Math.round((100 * premier.mots) / mots);
    const items: ParagraphItem[] = [
        {
            type: "text",
            content: `${mots.toLocaleString("fr-FR")} mots ont été prononcés en séance publique, hors interruptions et ` +
                "présidence de séance.",
        },
        { type: "highlight", content: `Le camp qui parle le plus : ${libelleCamp(premier.camp)}, avec ${part} % des mots.` },
    ];
    if (dto.partChronometree !== null) {
        items.push({
            type: "text",
            content: "L'Assemblée ne publie pas le temps de parole : il est estimé à partir de la vidéo des séances, " +
                `sur ${dto.partChronometree} % des mots.`,
        });
    }
    return items;
}

export const PAROLES_CAMPS_SECTION = defineSection({
    id: "paroles-camps",
    label: "La parole par groupe et pour le Gouvernement",
    icon: Mic,
    description:
        "Qui parle en séance publique, et combien : mots, prises de parole et temps de parole de chaque groupe politique " +
        "et du Gouvernement. Un député qui devient ministre est compté au Gouvernement à partir de ce moment.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature }: ThemeParams) => {
        const dto = await debatsGateway.getPrisesDeParole(legislature);
        return {
            "paroles-recit": dto,
            "chart-paroles-mots": { data: milliersDeMotsParCamp(dto.camps) },
            "chart-paroles-prises": { data: prisesDeParoleParCamp(dto.camps) },
            "chart-paroles-temps": { data: heuresParCamp(dto.camps) },
            "table-paroles-camps": dto.camps,
        };
    },
    blocks: [
        { type: "paragraph", colSpan: 4, dataId: "paroles-recit", render: buildParolesRecit },
        { type: "chart", colSpan: 4, config: chart("chart-paroles-mots") },
        { type: "chart", colSpan: 2, config: chart("chart-paroles-prises") },
        { type: "chart", colSpan: 2, config: chart("chart-paroles-temps") },
        {
            type: "table",
            colSpan: 4,
            ...table("table-paroles-camps"),
            title: "Tous les camps",
            subtitle: "Orateurs, prises de parole, mots et temps estimé",
            export: {
                filenameBase: "prises-de-parole-camps",
                csvColumns: [
                    { header: "Camp", value: (r) => sigleCamp(r.camp) },
                    { header: "Orateurs", value: (r) => r.orateurs },
                    { header: "Prises de parole", value: (r) => r.prisesDeParole },
                    { header: "Mots", value: (r) => r.mots },
                    { header: "Temps estimé (secondes)", value: (r) => r.tempsSecondes ?? "" },
                ],
            },
        },
    ],
});
