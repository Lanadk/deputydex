import {Calculator} from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { CardConfig, ChartConfig, RegistryEntry } from "@/app/(ui)/section-engine";
import {groupesGateway} from "@/app/(ui)/gateways/groupes/groupes.gateway";
import {GroupeVotesBilanDTO} from "@/app/domains/groupes/dto/groupe-votes-bilan.dto";
import {totalPositions, votesExprimes} from "@/app/domains/groupes/votes-bilan";
import {
    bilanGroupeChart,
    nombre,
    partDesPositions,
    scrutinsParticipes,
} from "@/app/(ui)/_shared/statistics/votes-bilan/votes-bilan.helpers";
import {
    F_GROUPE_SCRUTINS_PARTICIPES,
    F_GROUPE_VOTES_ABSENTS,
    F_GROUPE_VOTES_POSITION,
} from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/votes/votes-bilan.formules";
import type {GroupeParams} from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/groupe-params.types";

const CARDS = {
    'kpi-bilan-scrutins-participes': {displayType: 'kpi-card'},
    'kpi-bilan-pour': {displayType: 'kpi-card'},
    'kpi-bilan-contre': {displayType: 'kpi-card'},
    'kpi-bilan-abstention': {displayType: 'kpi-card'},
    'kpi-bilan-exprimes': {displayType: 'kpi-card'},
    'kpi-bilan-non-votant': {displayType: 'kpi-card'},
    'kpi-bilan-absent': {displayType: 'kpi-card'},
    'kpi-bilan-total': {displayType: 'kpi-card'},
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    'chart-bilan-votes-groupe': {
        title: 'Bilan des votes du groupe (en nombre)',
        subtitle: 'Toutes les positions de ses membres sur la législature',
        theme: 'vote-positions',
        displayType: 'bar',
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");

export const GROUPE_VOTES_BILAN_SECTION = defineSection({
    id: 'votes-bilan',
    label: 'Bilan des votes',
    description: "Combien de fois ses membres ont voté pour, contre, se sont abstenus, étaient non-votants ou absents, et à combien de scrutins le groupe a pris part",
    icon: Calculator,
    cols: 4,
    mobileCols: 2,
    lazy: true,
    fetch: async ({code, legislature}: GroupeParams) => {
        const bilan: GroupeVotesBilanDTO = await groupesGateway.getGroupeVotesBilan(code, legislature);
        const kpi = (label: string, value: string) => ({data: {label, value}});
        return {
            'kpi-bilan-scrutins-participes': kpi('scrutins auxquels le groupe a pris part', scrutinsParticipes(bilan)),
            'kpi-bilan-total': kpi('positions au total (un député × un scrutin)', nombre(totalPositions(bilan))),
            'kpi-bilan-exprimes': kpi('votes exprimés (pour + contre + abstention)', nombre(votesExprimes(bilan))),
            'kpi-bilan-absent': kpi(`absences · ${partDesPositions(bilan, bilan.absent)} des positions`, nombre(bilan.absent)),
            'kpi-bilan-pour': kpi('votes pour', nombre(bilan.pour)),
            'kpi-bilan-contre': kpi('votes contre', nombre(bilan.contre)),
            'kpi-bilan-abstention': kpi('abstentions', nombre(bilan.abstention)),
            'kpi-bilan-non-votant': kpi('non-votants (ne pouvaient pas voter)', nombre(bilan.nonVotant)),
            'chart-bilan-votes-groupe': {data: bilanGroupeChart(bilan)},
        };
    },
    blocks: [
        // Rangée 1 : les totaux. Rangée 2 : le détail des positions.
        {type: 'card', colSpan: 1, config: card('kpi-bilan-scrutins-participes')},
        {type: 'card', colSpan: 1, config: card('kpi-bilan-total')},
        {type: 'card', colSpan: 1, config: card('kpi-bilan-exprimes')},
        {type: 'card', colSpan: 1, config: card('kpi-bilan-absent')},
        {type: 'card', colSpan: 1, config: card('kpi-bilan-pour')},
        {type: 'card', colSpan: 1, config: card('kpi-bilan-contre')},
        {type: 'card', colSpan: 1, config: card('kpi-bilan-abstention')},
        {type: 'card', colSpan: 1, config: card('kpi-bilan-non-votant')},
        {type: 'formulas', colSpan: 4, formulas: [F_GROUPE_SCRUTINS_PARTICIPES, F_GROUPE_VOTES_POSITION, F_GROUPE_VOTES_ABSENTS]},
        {type: 'chart', colSpan: 4, config: chart('chart-bilan-votes-groupe')},
    ],
});
