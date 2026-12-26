import { Users } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ChartConfig, RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { groupeBadge } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/groupe-badge";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { questionsGateway } from "@/app/(ui)/gateways/questions/questions.gateway";
import { serieParGroupe } from "@/app/domains/questions/groupes-repartitions";
import type { QuestionsGroupeDTO } from "@/app/domains/questions/dto/questions.dto";

const nombre = (n: number) => n.toLocaleString("fr-FR");
const pourcentage = (n: number | null) => (n === null ? "—" : `${n.toLocaleString("fr-FR")} %`);

const CHARTS = {
    "chart-questions-groupes": { title: TITRES_GRAPHIQUES["questions-par-groupe"], theme: "questions", displayType: "bar", variant: "parliament-group" },
    "chart-questions-groupes-reponses": {
        title: "Réponses obtenues par groupe",
        theme: "questions",
        displayType: "bar",
        variant: "parliament-group",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const colonne = (id: keyof QuestionsGroupeDTO, header: string) =>
    ({ id, header, align: "right" as const, cell: (r: QuestionsGroupeDTO) => nombre(Number(r[id])) });

const TABLES = {
    "table-questions-groupes": {
        columns: [
            { id: "groupe", header: "Groupe", align: "left", cell: (r: QuestionsGroupeDTO) => groupeBadge(r.groupeCode) },
            colonne("questions", "Questions"),
            colonne("qe", "Écrites"),
            colonne("qg", "Au Gouvernement"),
            colonne("qosd", "Orales"),
            colonne("reponses", "Réponses"),
            { id: "taux", header: "Écrites répondues", align: "right", cell: (r: QuestionsGroupeDTO) => pourcentage(r.tauxReponseEcrites) },
            colonne("motsQuestionsEcrites", "Mots des questions écrites"),
            colonne("motsReponsesEcrites", "Mots des réponses"),
        ],
        getRowKey: (r: QuestionsGroupeDTO) => r.groupeCode,
        pagination: { pageSize: 20 },
        filter: {
            sortOptions: [
                { id: "questions", label: "Le plus de questions", field: "questions", direction: "desc" },
                { id: "reponses", label: "Le plus de réponses", field: "reponses", direction: "desc" },
                { id: "taux", label: "Les mieux répondus", field: "tauxReponseEcrites", direction: "desc" },
                { id: "mots", label: "Le plus de mots", field: "motsQuestionsEcrites", direction: "desc" },
            ],
            filterFields: [],
            applyMode: "auto",
        },
    } satisfies RegistryEntry<TableConfig<QuestionsGroupeDTO>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const chart = makeRegistryHelper(CHARTS, "ChartConfig");
const table = makeRegistryHelper(TABLES, "TableConfig");

export const QUESTIONS_GROUPES_SECTION = defineSection({
    id: "questions-groupes",
    label: "Les questions et les réponses par groupe",
    icon: Users,
    description:
        "Les questions des membres de chaque groupe et les réponses du Gouvernement. Les mots sont ceux des questions " +
        "écrites et de leurs réponses : les questions orales sont comptées avec la parole en séance.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature }: ThemeParams) => {
        const { groupes } = await questionsGateway.getQuestions(legislature);
        return {
            "chart-questions-groupes": { data: serieParGroupe(groupes, (g) => g.questions) },
            "chart-questions-groupes-reponses": { data: serieParGroupe(groupes, (g) => g.reponses) },
            "table-questions-groupes": groupes,
        };
    },
    blocks: [
        { type: "chart", colSpan: 2, config: chart("chart-questions-groupes"), comprendre: "questions-par-groupe" },
        { type: "chart", colSpan: 2, config: chart("chart-questions-groupes-reponses") },
        {
            type: "table",
            colSpan: 4,
            ...table("table-questions-groupes"),
            title: "Groupe par groupe",
            subtitle: "Le groupe est celui que l'Assemblée attache à la question",
            export: {
                filenameBase: "questions-groupes",
                csvColumns: [
                    { header: "Groupe", value: (r) => r.groupeCode },
                    { header: "Questions", value: (r) => r.questions },
                    { header: "Écrites", value: (r) => r.qe },
                    { header: "Au Gouvernement", value: (r) => r.qg },
                    { header: "Orales sans débat", value: (r) => r.qosd },
                    { header: "Réponses", value: (r) => r.reponses },
                    { header: "Écrites répondues (%)", value: (r) => r.tauxReponseEcrites ?? "" },
                    { header: "Mots des questions écrites", value: (r) => r.motsQuestionsEcrites },
                    { header: "Mots des réponses", value: (r) => r.motsReponsesEcrites },
                ],
            },
        },
    ],
});
