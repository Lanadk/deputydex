import { Calculator, PieChart } from "lucide-react";
import { defineSection } from "@/app/(ui)/section-engine";
import type { PageSection, ParagraphItem } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { GroupeVotesBilanDTO } from "@/app/domains/groupes/dto/groupe-votes-bilan.dto";
import { totalPositions, votesExprimes } from "@/app/domains/groupes/votes-bilan";
import { bilanGroupesChart, nombre, presentsAbsentsGroupesChart, scrutinsParticipes } from "@/app/(ui)/_shared/statistics/votes-bilan/votes-bilan.helpers";
import { maxBy } from "@/app/_shared/utils/max-by";
import { makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, CardConfig, ChartConfig, TableConfig } from "@/app/(ui)/section-engine";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";

/** Table "bilan des votes des groupes" : le DTO tel quel (`getGroupesVotesBilan`, déjà rangé de la gauche vers la droite). */
export type GroupeVotesBilanTableRow = GroupeVotesBilanDTO;

const CARDS = {
    "kpi-scrutins-total-legislature": { displayType: "kpi-card" },
    "kpi-votes-total-legislature": { displayType: "kpi-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    "chart-positions-vote-groupes": {
        title: "Répartition pour / contre / abstention par groupe (en %)",
        theme: "vote-positions",
        displayType: "stacked-bar",
    },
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

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");
const table = makeRegistryHelper(TABLES, "TableConfig");
type PositionsVoteRow = { label: string; pour: number; contre: number; abstention: number };

/** Segments empilés de `StackedBarChartLib`, dans l'ordre de la palette. */
const POSITIONS_VOTE_SERIES = [
    { dataKey: "pour", label: "Pour" },
    { dataKey: "contre", label: "Contre" },
    { dataKey: "abstention", label: "Abstention" },
];

/** Une série par groupe (`groupes.positions-de-vote`, shape `multi-series`) → une ligne par groupe, un segment par position. */
function toStackedBarData(series: { name: string; items: { label: string; value: number }[] }[]): PositionsVoteRow[] {
    return series.map((s) => ({
        label: s.name,
        pour: s.items.find((i) => i.label === "Pour")?.value ?? 0,
        contre: s.items.find((i) => i.label === "Contre")?.value ?? 0,
        abstention: s.items.find((i) => i.label === "Abstention")?.value ?? 0,
    }));
}

type PositionsRecitData = { legislature: number; rows: PositionsVoteRow[] };

function plusHaut(rows: PositionsVoteRow[], key: "pour" | "contre" | "abstention"): PositionsVoteRow | null {
    return maxBy(rows, (r) => r[key]) ?? null;
}

/**
 * Récit dynamique — extrêmes sur chaque position (le groupe qui vote le plus
 * souvent "pour", "contre", ou s'abstient le plus). Les groupes sans membre
 * actuel (renommés/dissous, ex: UDR → UDDPR) sont déjà exclus en amont par
 * `getPositionsVoteParGroupe` — pas de filtrage supplémentaire nécessaire ici.
 */
function buildPositionsRecit(dto: PositionsRecitData | undefined): ParagraphItem[] {
    if (!dto || dto.rows.length === 0) return [{ type: "text", content: "Données indisponibles pour l'instant." }];

    const items: ParagraphItem[] = [
        { type: "text", content: `Données pour la ${dto.legislature}ᵉ législature, hors non-votants.` },
    ];

    const plusPour = plusHaut(dto.rows, "pour");
    const plusContre = plusHaut(dto.rows, "contre");
    const plusAbstention = plusHaut(dto.rows, "abstention");

    if (plusPour) {
        items.push({ type: "highlight", content: `${plusPour.label} est le groupe qui vote le plus souvent "pour", dans ${plusPour.pour}% des votes exprimés.` });
    }
    if (plusContre) {
        items.push({ type: "highlight", content: `${plusContre.label} est celui qui vote le plus souvent "contre", dans ${plusContre.contre}% des votes exprimés.` });
    }
    if (plusAbstention) {
        items.push({ type: "text", content: `${plusAbstention.label} est le groupe qui s'abstient le plus souvent, dans ${plusAbstention.abstention}% des votes exprimés.` });
    }

    return items;
}

/**
 * "Les positions de vote des groupes" — répartition pour/contre/abstention de
 * chaque groupe politique, sur l'ensemble des scrutins de la législature.
 * Nouvelle stat catalogue `groupes.positions-de-vote` (scope aggregate,
 * shape multi-series) — voir `groupes.handlers.ts` /
 * `catalog/domains/groupes/registry.ts`. Conversion depuis le shape générique
 * `multi-series` (`toStackedBarData`) : une ligne par groupe, réutilisée par le récit.
 */
export const POSITIONS_DE_VOTE_SECTIONS: PageSection[] = [
    defineSection({
        id: "positions-de-vote-classement",
        label: "Pour, contre et abstention par groupe",
        icon: PieChart,
        description: "Un même scrutin peut recevoir un \"pour\" massif d'un groupe et un \"contre\" tout aussi " +
            "massif d'un autre — la répartition varie fortement d'un groupe à l'autre. Pour chaque groupe : part " +
            "de ses votes qui sont \"pour\" / \"contre\" / \"abstention\", sur le total de ses votes exprimés " +
            "(pour + contre + abstention), sur les scrutins publics (motions de censure et Congrès exclus), " +
            "non-votants exclus du calcul.",
        cols: 4,
        lazy: false,
        fetch: async ({ legislature: leg }: ThemeParams) => {
            const [stat, scrutinsTotal, votesTotal] = await Promise.all([
                statisticsGateway.fetchStat("groupes", "positions-de-vote", { filters: { legislature: leg } }),
                statisticsGateway.fetchStat("scrutins", "total", { filters: { legislature: leg } }),
                statisticsGateway.fetchStat("votes", "total", { filters: { legislature: leg } }),
            ]);
            const rows = stat.shape === "multi-series" ? toStackedBarData(stat.series) : [];
            // Deux notions distinctes à ne pas confondre : le nombre de
            // SCRUTINS (votes solennels/publics organisés) vs le cumul de
            // VOTES individuels des député·es (pour+contre+abstention+non-
            // votant) — voir scrutins.handlers.ts "total" / votes.handlers.ts
            // "total".
            const totalScrutins = scrutinsTotal.shape === "scalar" ? scrutinsTotal.value : null;
            const totalVotes = votesTotal.shape === "scalar" ? votesTotal.value : null;

            return {
                "positions-recit": { legislature: leg, rows },
                "chart-positions-vote-groupes": { data: rows, series: POSITIONS_VOTE_SERIES },
                "kpi-scrutins-total-legislature": {
                    data: { value: totalScrutins ?? "—", label: `scrutins — ${leg}ᵉ législature` },
                },
                "kpi-votes-total-legislature": {
                    data: { value: totalVotes ?? "—", label: `votes cumulés — ${leg}ᵉ législature` },
                },
            };
        },
        blocks: [
            { type: "card", colSpan: 2, config: card("kpi-scrutins-total-legislature") },
            { type: "card", colSpan: 2, config: card("kpi-votes-total-legislature") },
            { type: "chart", colSpan: 4, config: chart("chart-positions-vote-groupes") },
            {
                type: "paragraph",
                colSpan: 4,
                dataId: "positions-recit",
                render: buildPositionsRecit,
            },
        ],
    }),
    defineSection({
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
    }),
];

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
