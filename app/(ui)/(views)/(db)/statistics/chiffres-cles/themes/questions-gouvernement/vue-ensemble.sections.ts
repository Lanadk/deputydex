import { MessageCircleQuestion } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ChartConfig, ParagraphItem, RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { questionsGateway } from "@/app/(ui)/gateways/questions/questions.gateway";
import { QuestionsDTO, QuestionsThemeDTO } from "@/app/domains/questions/dto/questions.dto";
import { partsThemes } from "@/app/domains/questions/parts-themes";

const CHARTS = {
    "chart-questions-types": {
        title: TITRES_GRAPHIQUES["questions-par-type"],
        theme: "questions",
        displayType: "donut",
    },
    "chart-questions-parts-themes": {
        title: TITRES_GRAPHIQUES["themes-des-questions"],
        subtitle: "Les thèmes les plus fréquents, tous les autres réunis",
        theme: "questions",
        displayType: "donut",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const TABLES = {
    "table-questions-themes": {
        columns: [
            { id: "rang", header: "Rang", align: "center", cell: (r: QuestionsThemeDTO) => r.rang, width: 64 },
            { id: "theme", header: "Thème", align: "left", cell: (r: QuestionsThemeDTO) => r.theme },
            { id: "questions", header: "Questions", align: "center", cell: (r: QuestionsThemeDTO) => nombre(r.questions) },
        ],
        getRowKey: (r: QuestionsThemeDTO) => r.theme,
        pagination: { pageSize: 20 },
        filter: {
            sortOptions: [
                { id: "plus", label: "Les plus interrogés", field: "questions", direction: "desc" },
                { id: "moins", label: "Les moins interrogés", field: "questions", direction: "asc" },
                { id: "alpha", label: "Ordre alphabétique", field: "theme", direction: "asc" },
            ],
            filterFields: [{ field: "theme", label: "Thème", type: "string" }],
            applyMode: "auto",
        },
    } satisfies RegistryEntry<TableConfig<QuestionsThemeDTO>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const chart = makeRegistryHelper(CHARTS, "ChartConfig");
const table = makeRegistryHelper(TABLES, "TableConfig");

const nombre = (n: number) => n.toLocaleString("fr-FR");

export function buildQuestionsRecit(dto: QuestionsDTO | undefined): ParagraphItem[] {
    if (!dto?.total) return [{ type: "text", content: "Données indisponibles pour l'instant." }];
    const { total, themes, legislature } = dto;
    const [premier] = themes;

    const items: ParagraphItem[] = [
        {
            type: "text",
            content: `Sous la ${legislature}ᵉ législature, ${nombre(total.questions)} questions ont été posées au Gouvernement ` +
                `par ${nombre(total.auteurs)} député·es.`,
        },
    ];
    if (premier) {
        items.push({ type: "highlight", content: `Le thème le plus interrogé est « ${premier.theme} », avec ${nombre(premier.questions)} questions.` });
    }
    return items;
}

export const QUESTIONS_VUE_ENSEMBLE_SECTION = defineSection({
    id: "questions-vue-ensemble",
    label: "Les questions des députés",
    icon: MessageCircleQuestion,
    description:
        "Les député·es interrogent le Gouvernement de trois façons : les questions au Gouvernement, posées en direct " +
        "dans l'hémicycle ; les questions orales sans débat, posées en séance ; et les questions écrites, auxquelles " +
        "le ministère répond par écrit. Le thème est la rubrique attribuée par l'Assemblée à chaque question.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature }: ThemeParams) => {
        const dto = await questionsGateway.getQuestions(legislature);
        const { total, themes } = dto;
        return {
            "questions-recit": dto,
            "chart-questions-types": {
                data: total
                    ? [
                        { label: "Écrites", value: total.qe },
                        { label: "Au Gouvernement", value: total.qg },
                        { label: "Orales sans débat", value: total.qosd },
                    ]
                    : [],
            },
            "chart-questions-parts-themes": { data: partsThemes(themes) },
            "table-questions-themes": themes,
        };
    },
    blocks: [
        { type: "paragraph", colSpan: 4, dataId: "questions-recit", render: buildQuestionsRecit },
        { type: "chart", colSpan: 2, config: chart("chart-questions-types"), comprendre: "questions-par-type" },
        { type: "chart", colSpan: 2, config: chart("chart-questions-parts-themes"), comprendre: "themes-des-questions" },
        {
            type: "table",
            colSpan: 4,
            ...table("table-questions-themes"),
            title: "Tous les thèmes interrogés",
            subtitle: "Nombre de questions, tous types confondus",
            export: {
                filenameBase: "themes-questions",
                csvColumns: [
                    { header: "Rang", value: (r) => r.rang },
                    { header: "Thème", value: (r) => r.theme },
                    { header: "Questions", value: (r) => r.questions },
                ],
            },
        },
    ],
});
