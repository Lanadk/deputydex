import { FilePenLine } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { CardConfig, ChartConfig, ParagraphItem, RegistryEntry } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { nombre, pourcent } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/amendements.helpers";
import { amendementsGateway } from "@/app/(ui)/gateways/amendements/amendements.gateway";
import { AmendementsDTO } from "@/app/domains/amendements/dto/amendements.dto";
import { adoptionParAuteur, issuesAmendements } from "@/app/domains/amendements/amendements-repartitions";

const CARDS = {
    "kpi-amendements-deposes": { displayType: "kpi-card" },
    "kpi-amendements-taux-deputes": { displayType: "kpi-card" },
    "kpi-amendements-taux-rapporteurs": { displayType: "kpi-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    "chart-amendements-issues": { title: "Leur issue", theme: "amendements", displayType: "donut" },
    "chart-amendements-auteurs": {
        title: "Taux d'adoption selon l'auteur",
        subtitle: "En % des amendements dont l'issue est connue",
        theme: "amendements",
        displayType: "bar",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");

export function buildAmendementsRecit(dto: AmendementsDTO | undefined): ParagraphItem[] {
    const total = dto?.total;
    if (!total) return [{ type: "text", content: "Données indisponibles pour l'instant." }];

    return [
        {
            type: "text",
            content: `${nombre(total.deposes)} amendements déposés : ${nombre(total.parDeputes)} par des député·es en leur nom, ` +
                `${nombre(total.parRapporteurs)} par des rapporteurs et ${nombre(total.parGouvernement)} par le Gouvernement.`,
        },
        {
            type: "text",
            content: "Un rapporteur amende au nom d'une commission et voit ses amendements bien plus souvent adoptés : " +
                "les groupes et les député·es sont donc comparés séparément dans les deux rôles.",
        },
    ];
}

export const AMENDEMENTS_VUE_ENSEMBLE_SECTION = defineSection({
    id: "amendements-vue-ensemble",
    label: "Que deviennent les amendements",
    icon: FilePenLine,
    description:
        "Un amendement propose de modifier un texte, en commission ou en séance. Le taux d'adoption rapporte les adoptés " +
        "aux amendements dont l'issue est connue, irrecevables et retirés compris.",
    cols: 3,
    lazy: false,
    fetch: async ({ legislature }: ThemeParams) => {
        const dto = await amendementsGateway.getAmendements(legislature);
        const { total } = dto;
        return {
            "amendements-recit": dto,
            "kpi-amendements-deposes": { data: { value: total ? nombre(total.deposes) : "—", label: "Amendements déposés" } },
            "kpi-amendements-taux-deputes": {
                data: { value: total ? pourcent(total.tauxAdoptionDeputes) : "—", label: "Adoptés, quand un·e député·e amende en son nom" },
            },
            "kpi-amendements-taux-rapporteurs": {
                data: { value: total ? pourcent(total.tauxAdoptionRapporteurs) : "—", label: "Adoptés, quand c'est un rapporteur" },
            },
            "chart-amendements-issues": { data: total ? issuesAmendements(total) : [] },
            "chart-amendements-auteurs": { data: total ? adoptionParAuteur(total) : [] },
        };
    },
    blocks: [
        { type: "paragraph", colSpan: 3, dataId: "amendements-recit", render: buildAmendementsRecit },
        { type: "card", colSpan: 1, config: card("kpi-amendements-deposes") },
        { type: "card", colSpan: 1, config: card("kpi-amendements-taux-deputes") },
        { type: "card", colSpan: 1, config: card("kpi-amendements-taux-rapporteurs") },
        { type: "chart", colSpan: 3, config: chart("chart-amendements-issues") },
        { type: "chart", colSpan: 3, config: chart("chart-amendements-auteurs") },
    ],
});
