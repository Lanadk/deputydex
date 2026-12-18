import { Calculator } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ParagraphItem, RegistryEntry, ChartConfig, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { GroupeVotesBilanDTO } from "@/app/domains/groupes/dto/groupe-votes-bilan.dto";
import { totalPositions, votesExprimes } from "@/app/domains/groupes/votes-bilan";
import { bilanGroupesChart, nombre, presentsAbsentsGroupesChart, scrutinsParticipes } from "@/app/(ui)/_shared/statistics/votes-bilan/votes-bilan.helpers";
import { maxBy } from "@/app/_shared/utils/max-by";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";

/** Table "bilan des votes des groupes" : le DTO tel quel (`getGroupesVotesBilan`, déjà rangé de la gauche vers la droite). */
export type GroupeVotesBilanTableRow = GroupeVotesBilanDTO;

const CHARTS = {
    "chart-bilan-votes-groupes": {
        title: "Bilan des votes par groupe (en nombre de votes)",
        subtitle: "Pour, contre, abstention, non-votant et absent, empilés",
        theme: "vote-positions",
        displayType: "bar-multi",
    },
    "chart-bilan-votes-exprimes-groupes": {
        title: "Votes exprimés et non-votants par groupe (en nombre)",
        subtitle: "Sans les absents, qui écrasent l'échelle",
        theme: "vote-positions",
        displayType: "bar-multi",
    },
    "chart-bilan-presents-absents-groupes": {
        title: "Présents et absents par groupe (en nombre)",
        subtitle: "Présents : pour, contre, abstention et non-votant additionnés",
        theme: "vote-positions",
        displayType: "bar-multi",
    },
    "chart-bilan-presents-absents-groupes-pct": {
        title: "Présents et absents par groupe (en %)",
        subtitle: "Part de chaque groupe, comparable quelle que soit sa taille",
        theme: "vote-positions",
        displayType: "bar-multi",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const TABLES = {
    "table-bilan-votes-groupes": {
        columns: [
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeVotesBilanTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "scrutins", header: "Scrutins participés", align: "center", cell: (r: GroupeVotesBilanTableRow) => scrutinsParticipes(r) },
            { id: "pour", header: "Pour", align: "center", cell: (r: GroupeVotesBilanTableRow) => nombre(r.pour) },
            { id: "contre", header: "Contre", align: "center", cell: (r: GroupeVotesBilanTableRow) => nombre(r.contre) },
            { id: "abstention", header: "Abstention", align: "center", cell: (r: GroupeVotesBilanTableRow) => nombre(r.abstention) },
            { id: "non-votant", header: "Non-votant", align: "center", cell: (r: GroupeVotesBilanTableRow) => nombre(r.nonVotant) },
            { id: "absent", header: "Absent", align: "center", cell: (r: GroupeVotesBilanTableRow) => nombre(r.absent) },
        ],
        getRowKey: (r: GroupeVotesBilanTableRow) => r.groupeCode,
        filter: {
            sortOptions: [
                { id: "scrutins", label: "Plus de scrutins participés", field: "nbScrutinsParticipes", direction: "desc" },
                { id: "pour", label: "Plus de votes pour", field: "pour", direction: "desc" },
                { id: "contre", label: "Plus de votes contre", field: "contre", direction: "desc" },
                { id: "abstention", label: "Plus d'abstentions", field: "abstention", direction: "desc" },
                { id: "non-votant", label: "Plus de non-votants", field: "nonVotant", direction: "desc" },
                { id: "absent", label: "Plus d'absents", field: "absent", direction: "desc" },
            ],
            filterFields: undefined,
            applyMode: "auto",
        },
    } satisfies RegistryEntry<TableConfig<GroupeVotesBilanTableRow>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const chart = makeRegistryHelper(CHARTS, "ChartConfig");
const table = makeRegistryHelper(TABLES, "TableConfig");

type BilanRecitData = { legislature: number; bilans: GroupeVotesBilanDTO[] };

/**
 * Récit du bilan en nombres : le groupe qui a pris part au plus de scrutins, et
 * le poids des absents dans l'ensemble des positions (attendu : la plupart des
 * scrutins portent sur des amendements, où seule une partie des député·es vote).
 */
export function buildBilanRecit(dto: BilanRecitData | undefined): ParagraphItem[] {
    if (!dto || dto.bilans.length === 0) return [{ type: "text", content: "Données indisponibles pour l'instant." }];

    const items: ParagraphItem[] = [
        { type: "text", content: `Données pour la ${dto.legislature}ᵉ législature, groupes politiques ayant encore des membres.` },
    ];

    const plusPresent = maxBy(dto.bilans, (b) => b.nbScrutinsParticipes);
    if (!plusPresent) return items;
    items.push({
        type: "highlight",
        content: `${plusPresent.groupeLabel} est le groupe qui a pris part au plus grand nombre de scrutins : ${scrutinsParticipes(plusPresent)}.`,
    });

    const exprimes = dto.bilans.reduce((s, b) => s + votesExprimes(b), 0);
    const total = dto.bilans.reduce((s, b) => s + totalPositions(b), 0);
    const absents = dto.bilans.reduce((s, b) => s + b.absent, 0);
    if (total > 0) {
        items.push({
            type: "text",
            content: `Au total, ${nombre(exprimes)} votes exprimés (pour, contre ou abstention) et ${nombre(absents)} absences : ` +
                `les absents représentent ${Math.round((absents / total) * 100)} % des positions, car la plupart des scrutins ` +
                `portent sur des amendements, où seule une partie des député·es vote.`,
        });
    }

    return items;
}

export const POSITIONS_DE_VOTE_BILAN_SECTION = defineSection({
    id: "positions-de-vote-bilan",
    label: "Le bilan des votes, en nombres",
    icon: Calculator,
    description: "Combien de fois les député·es de chaque groupe ont voté pour, contre, se sont abstenu·es, " +
        "étaient non-votant·es ou absent·es, et à combien de scrutins le groupe a pris part. Non-votant : " +
        "le député ne pouvait pas voter (membre du Gouvernement, présidence de l'Assemblée ou de la séance). " +
        "Absent : l'open data ne liste pas les absents ; c'est un membre du groupe à la date du scrutin sans " +
        "aucun vote enregistré. Un groupe compte plus de votes qu'un autre d'abord parce qu'il a plus de membres.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature: leg }: ThemeParams) => {
        const bilans = await groupesGateway.getGroupesVotesBilan(leg);

        return {
            "bilan-votes-recit": { legislature: leg, bilans } satisfies BilanRecitData,
            "chart-bilan-votes-groupes": bilanGroupesChart(bilans),
            "chart-bilan-votes-exprimes-groupes": bilanGroupesChart(bilans, { avecAbsents: false }),
            "chart-bilan-presents-absents-groupes": presentsAbsentsGroupesChart(bilans),
            "chart-bilan-presents-absents-groupes-pct": presentsAbsentsGroupesChart(bilans, { enPourcentage: true }),
            "table-bilan-votes-groupes": bilans,
        };
    },
    blocks: [
        {
            type: "paragraph",
            colSpan: 4,
            dataId: "bilan-votes-recit",
            render: (data) => buildBilanRecit(data),
        },
        {
            type: "table",
            colSpan: 4,
            ...table("table-bilan-votes-groupes"),
            title: "Bilan des votes de chaque groupe",
            subtitle: "Groupes de la gauche vers la droite de l'hémicycle",
            export: {
                filenameBase: "bilan-votes-groupes",
                csvColumns: [
                    { header: "Groupe", value: (r) => r.groupeLabel },
                    { header: "Code", value: (r) => r.groupeCode },
                    { header: "Scrutins participés", value: (r) => r.nbScrutinsParticipes },
                    { header: "Scrutins tenus", value: (r) => r.nbScrutins },
                    { header: "Pour", value: (r) => r.pour },
                    { header: "Contre", value: (r) => r.contre },
                    { header: "Abstention", value: (r) => r.abstention },
                    { header: "Non-votant", value: (r) => r.nonVotant },
                    { header: "Absent", value: (r) => r.absent },
                ],
            },
        },
        { type: "chart", colSpan: 4, config: chart("chart-bilan-presents-absents-groupes-pct") },
        { type: "chart", colSpan: 4, config: chart("chart-bilan-presents-absents-groupes") },
        { type: "chart", colSpan: 4, config: chart("chart-bilan-votes-exprimes-groupes") },
        { type: "chart", colSpan: 4, config: chart("chart-bilan-votes-groupes") },
    ],
});
