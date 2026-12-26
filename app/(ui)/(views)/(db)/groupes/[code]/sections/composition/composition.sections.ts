import { REGLE_AGE } from "@/app/_shared/statistics/regle-age";
import {Users} from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { CardConfig, ChartConfig, RegistryEntry } from "@/app/(ui)/section-engine";
import {groupesGateway} from "@/app/(ui)/gateways/groupes/groupes.gateway";
import {GroupeCompositionDTO, GroupeExtremeAge} from "@/app/domains/groupes/dto/groupe-composition.dto";
import {formatValue, VALEUR_ABSENTE} from "@/app/_shared/utils/number";
import type {GroupeParams} from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/groupe-params.types";

const CARDS = {
    'kpi-actif-members': {displayType: 'kpi-card'},
    'kpi-age-average': {displayType: 'kpi-card'},
    'kpi-femmes-percent': {displayType: 'kpi-card'},
    'kpi-deputy-seniority': {displayType: 'kpi-card'},
    'kpi-deputy-location-from-election': {displayType: 'kpi-bar-card'},
    'kpi-deputy-location-from-birth-dep': {displayType: 'kpi-bar-card'},
    'kpi-deputy-location-from-birth-pays': {displayType: 'kpi-bar-card'},
    'kpi-deputy-tranche-age': {displayType: 'kpi-bar-card'},
    'kpi-extreme-plus-age': {displayType: 'kpi-card'},
    'kpi-extreme-plus-jeune': {displayType: 'kpi-card'},
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    'chart-groupe-professions-familles': {
        title: 'Familles de profession du groupe',
        theme: 'profession famille',
        displayType: 'bar'
    },
    'chart-groupe-professions-categorie': {
        title: 'Categories de profession du groupe',
        theme: 'profession categorie',
        displayType: 'bar'
    },
    'chart-deputy-parity': {
        title: 'Parité au sein du groupe parlementaire',
        theme: 'parity',
        displayType: 'donut'
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");

export const GROUPE_COMPOSITION_SECTION = defineSection({
    id: 'groupe-composition',
    label: 'Composition du groupe',
    icon: Users,
    description: "Membres du groupe : effectif, parité, âge et professions. " + REGLE_AGE,
    cols: 4,
    mobileCols: 2,
    lazy: true,
    fetch: async ({code, legislature}: GroupeParams) => {
        const composition: GroupeCompositionDTO = await groupesGateway.getGroupeComposition(code, legislature);
        const {parite, extremes} = composition;
        const extreme = (e: GroupeExtremeAge | null) => e ? `${e.nom} (${e.age} ans)` : VALEUR_ABSENTE;

        return {
            'kpi-extreme-plus-age': {
                data: {label: 'Député le plus âgé', value: extreme(extremes.plusAge)}
            },
            'kpi-extreme-plus-jeune': {
                data: {label: 'Député le plus jeune', value: extreme(extremes.plusJeune)}
            },
            'kpi-actif-members': {
                data: {label: 'membres actifs', value: formatValue(composition.countActifMembers)}
            },
            'kpi-age-average': {
                data: {label: 'âge moyen', value: formatValue(composition.averageMemberAge)}
            },
            'kpi-femmes-percent': {
                data: {label: 'de femmes', value: formatValue(composition.averageFemmePercent, {suffix: '%'})}
            },
            'kpi-deputy-seniority': {
                data: {label: 'mandat cumulé moyen', value: formatValue(composition.averageCumulatedMandat, {suffix: ' ans'})}
            },
            'kpi-deputy-tranche-age': {
                data: {
                    title: 'Tranche d\'âge des députés',
                    maxValue: Math.max(...composition.trancheAge.map(d => d.acteursCount), 1),
                    items: composition.trancheAge.map(d => ({
                        label: d.label,
                        value: d.acteursCount,
                    })),
                },
            },
            'kpi-deputy-location-from-election': {
                data: {
                    title: 'Top départements élection',
                    maxValue: Math.max(...composition.topDepartementsElection.map(d => d.count), 1),
                    items: composition.topDepartementsElection.map(d => ({
                        label: d.label,
                        value: d.count,
                    })),
                },
            },
            'kpi-deputy-location-from-birth-dep': {
                data: {
                    title: 'Top départements de naissance',
                    maxValue: Math.max(...composition.topDepartementsNaissance.map(d => d.count), 1),
                    items: composition.topDepartementsNaissance.map(d => ({
                        label: d.label,
                        value: d.count,
                    })),
                },
            },
            'kpi-deputy-location-from-birth-pays': {
                data: {
                    title: 'Top Pays de naissance',
                    maxValue: Math.max(...composition.topPaysNaissance.map(d => d.count), 1),
                    items: composition.topPaysNaissance.map(d => ({
                        label: d.label,
                        value: d.count,
                    })),
                },
            },
            'chart-deputy-parity': {
                data: parite ? [
                    {label: 'Hommes', value: parite.homme},
                    {label: 'Femmes', value: parite.femme}
                ] : []
            },
            'chart-groupe-professions-familles': {
                data: composition.professionFamilles.data.map(d => ({
                    label: d.label,
                    value: d.acteursCount,
                })),
            },
            'chart-groupe-professions-categorie': {
                data: composition.professionCategories.data.map(d => ({
                    label: d.label,
                    value: d.acteursCount,
                })),
            },
        };
    },
    blocks: [
        {type: 'card', colSpan: 1, config: card('kpi-actif-members')},
        {type: 'card', colSpan: 1, config: card('kpi-age-average')},
        {type: 'card', colSpan: 1, config: card('kpi-femmes-percent')},
        {type: 'card', colSpan: 1, config: card('kpi-deputy-seniority')},
        {type: 'card', colSpan: 2, config: card('kpi-deputy-location-from-election')},
        {type: 'card', colSpan: 2, config: card('kpi-deputy-location-from-birth-dep')},
        {type: 'card', colSpan: 2, config: card('kpi-deputy-tranche-age')},
        {type: 'card', colSpan: 2, config: card('kpi-deputy-location-from-birth-pays')},
        {type: 'card', colSpan: 1, config: card('kpi-extreme-plus-jeune')},
        {type: 'card', colSpan: 1, config: card('kpi-extreme-plus-age')},
        {type: 'chart', colSpan: 4, config: chart('chart-deputy-parity')},
        {type: 'chart', colSpan: 4, config: chart('chart-groupe-professions-familles')},
        {type: 'chart', colSpan: 4, config: chart('chart-groupe-professions-categorie')},
    ],
});
