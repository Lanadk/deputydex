import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { Vote } from "lucide-react";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { votePositionColor } from "@/app/(ui)/_shared/adapter/vote-position.adapter";
import { F_DEPUTE_PARTICIPATION_VOTES } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/votes/votes.formules";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, CardConfig, ChartConfig } from "@/app/(ui)/section-engine";
import type { DeputeParams } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/depute-params.types";

const CARDS = {
    "kpi-vote-participation": { displayType: "kpi-card" },
    "kpi-vote-fidelite": { displayType: "kpi-card" },
    "kpi-vote-rebel": { displayType: "kpi-card" },
    "kpi-vote-total": { displayType: "kpi-card" },
    "kpi-vote-breakdown": {
        displayType: "kpi-bar-card",
    },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    "chart-vote-positions": {
        title: TITRES_GRAPHIQUES["repartition-des-votes"],
        subtitle: "Pour / Contre / Abstention / Non-votant",
        theme: "vote-positions",
        displayType: "donut",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");

export const DEPUTE_COMPORTEMENT_VOTE_SECTION = defineSection({
    id: "votes-comportement",
    label: "Comportement au vote",
    icon: Vote,
    description: "Participation, fidélité au groupe et votes rebelles sur cette législature",
    cols: 4,
    mobileCols: 2,
    lazy: true,
    fetch: async ({ uid, legislature }: DeputeParams) => {
        const stats = await deputesGateway.getDeputeVoteStats(uid, legislature);

        return {
            "kpi-vote-participation": {
                data: {
                    label: "participation aux votes (délégations comprises)",
                    value: stats.tauxParticipation !== null ? `${stats.tauxParticipation}%` : "—",
                },
            },
            "kpi-vote-fidelite": {
                data: {
                    label: TITRES_GRAPHIQUES["fidelite-au-groupe"].toLowerCase(),
                    value: stats.tauxFidelite !== null ? `${stats.tauxFidelite}%` : "—",
                },
            },
            "kpi-vote-rebel": {
                data: {
                    label: "votes rebelles",
                    value: stats.rebelVotesCount,
                },
            },
            // Ses votes exprimés, rapportés aux scrutins où il pouvait voter (dénominateur du taux).
            "kpi-vote-total": {
                data: {
                    label: stats.scrutinsVotables !== null
                        ? `votes exprimés, sur ${stats.scrutinsVotables} scrutins où il pouvait voter`
                        : "votes exprimés",
                    value: stats.votesExprimes ?? "—",
                },
            },
            "kpi-vote-breakdown": {
                data: {
                    title: TITRES_GRAPHIQUES["repartition-des-votes"],
                    maxValue: stats.totalVotes,
                    items: [
                        { label: "Pour", value: stats.totalPour, color: votePositionColor("pour") },
                        { label: "Contre", value: stats.totalContre, color: votePositionColor("contre") },
                        { label: "Abstention", value: stats.totalAbstentions, color: votePositionColor("abstention") },
                        { label: "Non-votant", value: stats.totalNonVotants, color: votePositionColor("non_votant") },
                    ],
                },
            },
            "chart-vote-positions": {
                data: [
                    { label: "Pour", value: stats.totalPour },
                    { label: "Contre", value: stats.totalContre },
                    { label: "Abstention", value: stats.totalAbstentions },
                    { label: "Non-votant", value: stats.totalNonVotants },
                ],
            },
        };
    },
    blocks: [
        { type: "card", colSpan: 1, config: card("kpi-vote-total") },
        { type: "card", colSpan: 1, config: card("kpi-vote-participation") },
        { type: "card", colSpan: 1, config: card("kpi-vote-fidelite"), comprendre: "fidelite-au-groupe" },
        { type: "card", colSpan: 1, config: card("kpi-vote-rebel") },
        // Rangée de 4 KPI : un seul accordéon sur toute la largeur.
        { type: "formulas", colSpan: 4, formulas: [F_DEPUTE_PARTICIPATION_VOTES] },
        { type: "card", colSpan: 2, config: card("kpi-vote-breakdown") },
        { type: "chart", colSpan: 2, config: chart("chart-vote-positions"), comprendre: "repartition-des-votes" },
    ],
});
