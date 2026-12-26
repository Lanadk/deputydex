import { Reply } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { CardConfig, ChartConfig, ParagraphItem, RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { questionsGateway } from "@/app/(ui)/gateways/questions/questions.gateway";
import { QuestionsMinistereDTO, QuestionsSuiviDTO } from "@/app/domains/questions/dto/questions-reponses.dto";
import { etatsReponses, tranchesDelais } from "@/app/domains/questions/reponses-repartitions";

const nombre = (n: number) => n.toLocaleString("fr-FR");
const pourcent = (n: number) => `${n.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;
const jour = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { timeZone: "UTC" });
const jours = (n: number | null) => (n === null ? "—" : `${nombre(n)} jours`);
const periode = (r: QuestionsMinistereDTO) =>
    r.premiereQuestion && r.derniereQuestion ? `${jour(r.premiereQuestion)} – ${jour(r.derniereQuestion)}` : "—";

const CARDS = {
    "kpi-questions-delai-median": { displayType: "kpi-card" },
    "kpi-questions-attente": { displayType: "kpi-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    "chart-questions-etats": {
        title: "Où en sont les questions écrites",
        theme: "questions",
        displayType: "donut",
    },
    "chart-questions-delais": {
        title: TITRES_GRAPHIQUES["delais-de-reponse"],
        subtitle: "Questions écrites ayant reçu une réponse, par délai",
        theme: "questions",
        displayType: "bar",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const TABLES = {
    "table-questions-ministeres": {
        columns: [
            { id: "ministere", header: "Ministère", align: "left", cell: (r: QuestionsMinistereDTO) => r.ministere },
            { id: "periode", header: "Interrogé du – au", align: "center", cell: periode },
            { id: "questions", header: "Questions", align: "center", cell: (r: QuestionsMinistereDTO) => nombre(r.questions) },
            { id: "taux", header: "Avec réponse", align: "center", cell: (r: QuestionsMinistereDTO) => pourcent(r.tauxReponse) },
            { id: "delai", header: "Délai médian", align: "center", cell: (r: QuestionsMinistereDTO) => jours(r.delaiMedianJours) },
        ],
        getRowKey: (r: QuestionsMinistereDTO) => r.ministere,
        pagination: { pageSize: 20 },
        filter: {
            sortOptions: [
                { id: "plus", label: "Les plus interrogés", field: "questions", direction: "desc" },
                { id: "taux-haut", label: "Meilleur taux", field: "tauxReponse", direction: "desc" },
                { id: "taux-bas", label: "Taux le plus bas", field: "tauxReponse", direction: "asc" },
                { id: "delai-long", label: "Délai le plus long", field: "delaiMedianJours", direction: "desc" },
                { id: "delai-court", label: "Délai le plus court", field: "delaiMedianJours", direction: "asc" },
            ],
            filterFields: [{ field: "ministere", label: "Ministère", type: "string" }],
            applyMode: "auto",
        },
    } satisfies RegistryEntry<TableConfig<QuestionsMinistereDTO>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");
const table = makeRegistryHelper(TABLES, "TableConfig");

export function buildReponsesRecit(dto: QuestionsSuiviDTO | undefined): ParagraphItem[] {
    const reponses = dto?.reponses;
    if (!reponses?.ecrites) return [{ type: "text", content: "Données indisponibles pour l'instant." }];

    return [
        {
            type: "text",
            content: `Sur ${nombre(reponses.ecrites)} questions écrites, ${nombre(reponses.repondues)} ont reçu une réponse, ` +
                `soit ${pourcent((100 * reponses.repondues) / reponses.ecrites)}.`,
        },
        { type: "text", content: `Données arrêtées au ${jour(reponses.dateReference)}.` },
    ];
}

export const QUESTIONS_REPONSES_SECTION = defineSection({
    id: "questions-reponses",
    label: "Les réponses du Gouvernement",
    icon: Reply,
    description:
        "Seules les questions écrites sont suivies ici : les autres sont posées en séance. Le délai court du dépôt de la " +
        "question à la publication de la réponse ; le délai médian ne porte que sur les questions qui en ont reçu une.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature }: ThemeParams) => {
        const dto = await questionsGateway.getQuestionsSuivi(legislature);
        const { reponses, ministeres } = dto;
        return {
            "questions-reponses-recit": dto,
            "kpi-questions-delai-median": {
                data: { value: jours(reponses?.delaiMedianJours ?? null), label: "Délai médian de réponse" },
            },
            "kpi-questions-attente": {
                data: {
                    value: reponses ? nombre(reponses.enAttente2Mois) : "—",
                    label: "Questions en attente depuis plus de 2 mois",
                },
            },
            "chart-questions-etats": { data: reponses ? etatsReponses(reponses) : [] },
            "chart-questions-delais": { data: reponses ? tranchesDelais(reponses) : [] },
            "table-questions-ministeres": ministeres,
        };
    },
    blocks: [
        { type: "paragraph", colSpan: 4, dataId: "questions-reponses-recit", render: buildReponsesRecit },
        { type: "card", colSpan: 2, config: card("kpi-questions-delai-median") },
        { type: "card", colSpan: 2, config: card("kpi-questions-attente") },
        { type: "chart", colSpan: 4, config: chart("chart-questions-etats") },
        { type: "chart", colSpan: 4, config: chart("chart-questions-delais"), comprendre: "delais-de-reponse" },
        {
            type: "table",
            colSpan: 4,
            ...table("table-questions-ministeres"),
            title: TITRES_GRAPHIQUES["questions-par-ministere"],
            comprendre: "questions-par-ministere",
            subtitle: "Questions écrites, par intitulé de ministère : il change d'un gouvernement à l'autre, et un ministère récent a eu moins de temps pour répondre",
            export: {
                filenameBase: "questions-ministeres",
                csvColumns: [
                    { header: "Ministère", value: (r) => r.ministere },
                    { header: "Première question", value: (r) => r.premiereQuestion ?? "" },
                    { header: "Dernière question", value: (r) => r.derniereQuestion ?? "" },
                    { header: "Questions", value: (r) => r.questions },
                    { header: "Avec réponse (%)", value: (r) => r.tauxReponse },
                    { header: "Délai médian (jours)", value: (r) => r.delaiMedianJours ?? "" },
                ],
            },
        },
    ],
});
