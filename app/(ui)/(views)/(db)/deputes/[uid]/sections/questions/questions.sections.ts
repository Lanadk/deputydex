import { MessageCircleQuestion } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { CardConfig, RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { questionsGateway } from "@/app/(ui)/gateways/questions/questions.gateway";
import type { QuestionsThemeDTO } from "@/app/domains/questions/dto/questions.dto";
import type { DeputeParams } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/depute-params.types";

const CARDS = {
    "kpi-questions-ecrites": { displayType: "kpi-card" },
    "kpi-questions-gouvernement": { displayType: "kpi-card" },
    "kpi-questions-orales": { displayType: "kpi-card" },
    "kpi-questions-par-mois": { displayType: "kpi-card" },
    "kpi-questions-rang": { displayType: "kpi-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const TABLES = {
    "table-questions-depute-themes": {
        columns: [
            { id: "rang", header: "Rang", align: "center", cell: (r: QuestionsThemeDTO) => r.rang, width: 64 },
            { id: "theme", header: "Thème", align: "left", cell: (r: QuestionsThemeDTO) => r.theme },
            { id: "questions", header: "Questions", align: "center", cell: (r: QuestionsThemeDTO) => r.questions },
        ],
        getRowKey: (r: QuestionsThemeDTO) => r.theme,
        pagination: { pageSize: 20 },
        filter: {
            sortOptions: [
                { id: "plus", label: "Les plus interrogés d'abord", field: "questions", direction: "desc" },
                { id: "moins", label: "Les moins interrogés d'abord", field: "questions", direction: "asc" },
                { id: "alpha", label: "Ordre alphabétique", field: "theme", direction: "asc" },
            ],
            filterFields: [{ field: "theme", label: "Thème", type: "string" }],
            applyMode: "auto",
        },
    } satisfies RegistryEntry<TableConfig<QuestionsThemeDTO>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const table = makeRegistryHelper(TABLES, "TableConfig");

export const DEPUTE_QUESTIONS_SECTION = defineSection({
    id: "questions",
    label: "Questions au Gouvernement",
    icon: MessageCircleQuestion,
    description:
        "Les questions posées sur cette législature, et leurs thèmes. Le rang compare le nombre de " +
        "questions par mois de mandat entre député·es ; les mandats trop courts et la présidence de l'Assemblée ne sont pas classés.",
    cols: 3,
    mobileCols: 2,
    lazy: true,
    fetch: async ({ uid, legislature }: DeputeParams) => {
        const { qe, qg, qosd, themes, classement } = await questionsGateway.getDeputeQuestions(uid, legislature);
        return {
            "kpi-questions-ecrites": { data: { label: "questions écrites", value: qe } },
            "kpi-questions-gouvernement": { data: { label: "questions au Gouvernement", value: qg } },
            "kpi-questions-orales": { data: { label: "questions orales sans débat", value: qosd } },
            "kpi-questions-par-mois": {
                data: {
                    label: "questions par mois de mandat",
                    value: classement ? classement.questionsParMois.toLocaleString("fr-FR", { maximumFractionDigits: 2 }) : "—",
                },
            },
            "kpi-questions-rang": {
                data: {
                    label: classement ? `rang sur ${classement.effectif} député·es classé·es` : "non classé·e",
                    value: classement ? classement.rang : "—",
                },
            },
            "table-questions-depute-themes": themes,
        };
    },
    blocks: [
        { type: "card", colSpan: 1, config: card("kpi-questions-ecrites") },
        { type: "card", colSpan: 1, config: card("kpi-questions-gouvernement") },
        { type: "card", colSpan: 1, config: card("kpi-questions-orales") },
        { type: "card", colSpan: 1, config: card("kpi-questions-par-mois") },
        { type: "card", colSpan: 1, config: card("kpi-questions-rang") },
        {
            type: "table",
            colSpan: 3,
            ...table("table-questions-depute-themes"),
            title: "Tous ses thèmes",
            subtitle: "Rubrique attribuée par l'Assemblée, tous types de questions confondus",
            export: {
                filenameBase: "themes-questions-depute",
                csvColumns: [
                    { header: "Rang", value: (r) => r.rang },
                    { header: "Thème", value: (r) => r.theme },
                    { header: "Questions", value: (r) => r.questions },
                ],
            },
        },
    ],
});
