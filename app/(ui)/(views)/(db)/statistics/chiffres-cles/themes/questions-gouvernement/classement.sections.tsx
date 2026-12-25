import { ListOrdered } from "lucide-react";
import Link from "next/link";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { questionsGateway } from "@/app/(ui)/gateways/questions/questions.gateway";
import { QuestionsDeputeDTO } from "@/app/domains/questions/dto/questions.dto";

export type QuestionsDeputeTableRow = QuestionsDeputeDTO & { rank: number };

const nomComplet = (d: QuestionsDeputeDTO) => `${d.prenom ?? ""} ${d.nom ?? ""}`.trim();

const parMois = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 2 });

const TABLES = {
    "table-questions-deputes": {
        columns: [
            { id: "rank", header: "Rang", align: "center", cell: (r: QuestionsDeputeTableRow) => r.rank, width: 64 },
            {
                id: "depute",
                header: "Député·e",
                align: "left",
                cell: (r: QuestionsDeputeTableRow) => <Link href={`/deputes/${r.uid}`} className="summary-list-card__link">{nomComplet(r)}</Link>,
            },
            { id: "groupe", header: "Groupe", align: "center", cell: (r: QuestionsDeputeTableRow) => r.groupeCode ?? "—" },
            { id: "questions", header: "Questions posées", align: "center", cell: (r: QuestionsDeputeTableRow) => r.questions },
            { id: "reponses", header: "Réponses reçues", align: "center", cell: (r: QuestionsDeputeTableRow) => r.reponses },
            { id: "parMois", header: "Par mois de mandat", align: "center", cell: (r: QuestionsDeputeTableRow) => parMois(r.questionsParMois) },
        ],
        getRowKey: (r: QuestionsDeputeTableRow) => r.uid,
        pagination: { pageSize: 20 },
        filter: {
            sortOptions: [
                { id: "le-plus", label: "En posent le plus", field: "questionsParMois", direction: "desc" },
                { id: "le-moins", label: "En posent le moins", field: "questionsParMois", direction: "asc" },
            ],
            filterFields: [{ field: "groupeCode", label: "Groupe", type: "select" }],
            selectOptionsFromRows: {
                groupeCode: (rows) => Array.from(new Set(rows.map((r) => r.groupeCode).filter((c): c is string => !!c)))
                    .sort((a, b) => a.localeCompare(b, "fr"))
                    .map((c) => ({ value: c, label: c })),
            },
            applyMode: "auto",
        },
    } satisfies RegistryEntry<TableConfig<QuestionsDeputeTableRow>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const table = makeRegistryHelper(TABLES, "TableConfig");

export const QUESTIONS_CLASSEMENT_SECTION = defineSection({
    id: "questions-classement",
    label: "Qui en pose le plus, qui en pose le moins",
    icon: ListOrdered,
    description:
        "Les député·es classé·es selon leur nombre de questions par mois de mandat, pour comparer des mandats de durées " +
        "différentes. Comme dans le score d'activité, les mandats trop courts ne sont pas classés, ni la présidence de " +
        "l'Assemblée. Poser peu de questions ne dit rien du reste de l'activité d'un·e député·e.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature }: ThemeParams) => {
        const { deputes } = await questionsGateway.getQuestions(legislature);
        return { "table-questions-deputes": deputes.map((d, i) => ({ ...d, rank: i + 1 })) };
    },
    blocks: [
        {
            type: "table",
            colSpan: 4,
            ...table("table-questions-deputes"),
            title: "Les questions de chaque député·e",
            subtitle: "Trier pour voir qui en pose le plus ou le moins ; cliquer sur un nom pour ouvrir sa fiche",
            export: {
                filenameBase: "questions-deputes",
                csvColumns: [
                    { header: "Rang", value: (r) => r.rank },
                    { header: "Député", value: (r) => nomComplet(r) },
                    { header: "Groupe", value: (r) => r.groupeCode ?? "" },
                    { header: "Questions posées", value: (r) => r.questions },
                    { header: "Réponses reçues", value: (r) => r.reponses },
                    { header: "Par mois de mandat", value: (r) => r.questionsParMois },
                ],
            },
        },
    ],
});
