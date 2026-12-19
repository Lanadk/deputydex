import {Vote} from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { CardConfig, ChartConfig, ParagraphItem, RegistryEntry } from "@/app/(ui)/section-engine";
import {groupesGateway} from "@/app/(ui)/gateways/groupes/groupes.gateway";
import {GroupeCohesionDTO} from "@/app/domains/groupes/dto/groupe-cohesion.dto";
import type {GroupeParams} from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/groupe-params.types";

const CARDS = {
    'kpi-groupe-vote-cohesion': {displayType: 'kpi-card'},
    'kpi-groupe-nb-scrutins-legislature': {displayType: 'kpi-card'},
    'kpi-groupe-gouvernement-proximity': {displayType: 'kpi-card'},
    'kpi-groupe-average-scrutin-presence-legislature': {displayType: 'kpi-card'},
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    'chart-evolution-cohesion-legislature': {
        title: 'Part des votes alignés sur le groupe, mois par mois (en %)',
        theme: 'cohesion',
        displayType: 'line'
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");

/**
 * Définition de la cohésion sous le graphe : la part des votes alignés (mise
 * en avant dans la carte) et, à côté, l'indice de Hix du groupe.
 */
export function buildCohesionDefinition(cohesion: GroupeCohesionDTO | undefined): ParagraphItem[] {
    const hix = cohesion?.indiceHixLegislature;
    return [
        {
            type: 'callout',
            variant: 'info',
            title: 'Comment est calculée la cohésion ?',
            paragraphs: [
                "Sur chaque scrutin, la position majoritaire du groupe est celle (pour, contre ou abstention) que ses membres " +
                "ont le plus choisie. La cohésion est la part des votes du groupe qui suivent cette position, en moyenne " +
                "sur les scrutins publics de l'Assemblée où au moins 5 membres du groupe ont voté (motions de censure et Congrès exclus).",
                (hix != null ? `Indice de cohésion de Hix du groupe : ${hix} sur 100. ` : '') +
                "Cet indice, courant en science politique, vaut 100 quand tout le groupe vote pareil et 0 quand il se partage " +
                "en trois tiers égaux ; il est plus sévère que la part des votes alignés (8 pour et 2 contre : 80 % de votes alignés, indice 70).",
            ],
        },
    ];
}

export const GROUPE_VOTES_COHESION_SECTION = defineSection({
    id: 'votes-cohesion',
    label: 'Votes et cohésion',
    description: 'Positions de vote du groupe et cohésion de ses membres',
    icon: Vote,
    cols: 4,
    mobileCols: 2,
    lazy: true,
    fetch: async ({code, legislature: leg}: GroupeParams) => {
        const cohesion: GroupeCohesionDTO = await groupesGateway.getGroupeCohesion(code, leg);
        return {
            'kpi-groupe-vote-cohesion': {
                data: {
                    label: 'votes alignés sur le groupe',
                    value: cohesion.tauxAlignementLegislature != null ? `${cohesion.tauxAlignementLegislature}%` : '-',
                }
            },
            'cohesion-definition': cohesion,
            'kpi-groupe-nb-scrutins-legislature': {
                data: {
                    label: 'scrutins de la législature',
                    value: cohesion.nbScrutinsCouverts ?? '-',
                }
            },
            'kpi-groupe-average-scrutin-presence-legislature': {
                data: {
                    // Participation aux scrutins éligibles (agg_groupes_stats_participation_legislature),
                    // pas la présence : celle-ci a sa propre section.
                    label: 'participation aux votes',
                    value: cohesion.tauxParticipationLegislature != null ? `${cohesion.tauxParticipationLegislature}%` : '-',
                }
            },
            'kpi-groupe-gouvernement-proximity': {
                data: {
                    label: 'proximité gouvernement',
                    value: cohesion.tauxProximiteGouvernement != null ? `${cohesion.tauxProximiteGouvernement}%` : '-',
                }
            },
            'chart-evolution-cohesion-legislature': {
                data: (cohesion.evolutionCohesionLegislature?? []).map(d => ({
                    label: d.key,
                    value: d.value
                })),
            }
        };
    },
    blocks: [
        {type: 'card', colSpan: 1, config: card('kpi-groupe-vote-cohesion')},
        {type: 'card', colSpan: 1, config: card('kpi-groupe-nb-scrutins-legislature')},
        {type: 'card', colSpan: 1, config: card('kpi-groupe-average-scrutin-presence-legislature')},
        {type: 'card', colSpan: 1, config: card('kpi-groupe-gouvernement-proximity')},
        {type: 'chart', colSpan: 4, config: chart('chart-evolution-cohesion-legislature')},
        {type: 'paragraph', colSpan: 4, dataId: 'cohesion-definition', render: buildCohesionDefinition},
    ],
});
