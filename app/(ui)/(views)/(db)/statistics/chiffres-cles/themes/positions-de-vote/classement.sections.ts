import { PieChart } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ParagraphItem, RegistryEntry, CardConfig, ChartConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { maxBy } from "@/app/_shared/utils/max-by";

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
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");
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

export const POSITIONS_DE_VOTE_CLASSEMENT_SECTION = defineSection({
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
});
