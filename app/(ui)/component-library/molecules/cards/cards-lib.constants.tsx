"use client"

import {KpiCardLib} from "@/app/(ui)/component-library/molecules/cards/kpi-card/kpi-card-lib";
import {KpiBarCardLib} from "@/app/(ui)/component-library/molecules/cards/kpi-bar-card/kpi-bar-card-lib";
import {SummaryListCardLib} from "@/app/(ui)/component-library/molecules/cards/summary-list-card/summary-list-card";

const KPI_CODE_SIMPLE_USAGE = `<KpiCardLib
    kpiValue="88"
    kpiLabel="membres"
/>`

const KPI_CODE_SMALL_USAGE = `<KpiCardLib
    size="sm"
    kpiValue="Conception graphique, rédaction et développement web"
    kpiLabel="catégorie"
/>`

const KPI_BAR_CARD_SIMPLE_USAGE = `<KpiBarCardLib
    title='Répartition'
    items={[
        { label: 'En ligne', value: 50},
        { label: 'En magasin', value: 50},
    ]}
    maxValue={100}
/>`

const KPI_BAR_CARD_FOOTER_USAGE = `<KpiBarCardLib
    title='Répartition'
    items={[
        { label: 'En ligne', value: 50},
        { label: 'En magasin', value: 50},
    ]}
    maxValue={100}
    footer='Donnée du 09/10/2022'
    showFooterDivider={true}
/>`

const SUMMARY_LIST_CARD_SIMPLE_USAGE = `<SummaryListCardLib
    title="Commandes"
    items={[
        { label: "En ligne", value: 25 },
        { label: "En magasin", value: 25 },
    ]}
/>`

const SUMMARY_LIST_CARD_BADGE_USAGE = `<SummaryListCardLib
    title="Dernières tâches"
    items={[
        { label: "Préparer la livraison", badge: { text: "Fait", variant: "primary" } },
        { label: "Relancer le fournisseur", badge: { text: "Bloqué", variant: "secondary" } },
        { label: "Mettre à jour le catalogue", badge: { text: "En pause", variant: "tertiary" } },
        { label: "Texte avec lien", href: "https://example.com", badge: { text: "Fait", variant: "primary" } },
    ]}
/>`


export const getCardsSections = () => [
    {
        title: 'KPI Card Simple usage',
        code: KPI_CODE_SIMPLE_USAGE,
        component: (
            <KpiCardLib
                kpiValue="88"
                kpiLabel="membres"
            />
        )
    },
    {
        title: 'KPI Card small usage (valeur texte long)',
        code: KPI_CODE_SMALL_USAGE,
        component: (
            <div className="w-40">
                <KpiCardLib
                    size="sm"
                    kpiValue="Conception graphique, rédaction et développement web"
                    kpiLabel="catégorie"
                />
            </div>
        )
    },
    {
        title: 'KPI Bar card simple usage',
        code: KPI_BAR_CARD_SIMPLE_USAGE,
        component: (
            <KpiBarCardLib
                title='Répartition'
                items={[
                    {label: 'En ligne', value: 50},
                    {label: 'En magasin', value: 50},
                ]}
                maxValue={100}
            />
        )
    },
    {
        title: 'KPI Bar card footer usage',
        code: KPI_BAR_CARD_FOOTER_USAGE,
        component: (
            <KpiBarCardLib
                title='Répartition'
                items={[
                    {label: 'En ligne', value: 50},
                    {label: 'En magasin', value: 50},
                ]}
                maxValue={100}
                footer='Donnée du 09/10/2022'
                showFooterDivider={true}
            />
        )
    },
    {
        title: 'Summary list card simple usage',
        code: SUMMARY_LIST_CARD_SIMPLE_USAGE,
        component: (
            <SummaryListCardLib
                title='Commandes'
                items={[
                    {label: 'En ligne', value: 25},
                    {label: 'En magasin', value: 25},
                ]}
            />
        )
    },
    {
        title: 'Summary list card badge usage',
        code: SUMMARY_LIST_CARD_BADGE_USAGE,
        component: (
            <SummaryListCardLib
                title='Dernières tâches'
                items={[
                    {label: 'Préparer la livraison', badge: {text: 'Fait', variant: 'primary'}},
                    {label: 'Relancer le fournisseur', badge: {text: 'Bloqué', variant: 'secondary'}},
                    {label: 'Mettre à jour le catalogue', badge: {text: 'En pause', variant: 'tertiary'}},
                    {label: 'Texte avec lien', href: 'https://example.com', badge: {text: 'Fait', variant: 'primary'}},
                ]}
            />
        )
    },
];
