import {Gauge} from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { CardConfig, ChartConfig, RegistryEntry } from "@/app/(ui)/section-engine";
import {statisticsGateway} from "@/app/(ui)/gateways/statistics/statistics.gateway";
import {
    avertissementPresence,
    CLE_TAUX,
    comparaison,
    itemsOf,
    lireStat,
    pct,
    pointsOf,
    seriesOf,
    valeursComposantes,
    valeursGroupe,
} from "@/app/(ui)/_shared/statistics/presence/presence-section.helpers";
import {
    F_PRESENCE_GROUPE,
    F_PRESENCE_GROUPE_ANNEE,
    F_PRESENCE_GROUPE_COMMISSION,
    F_PRESENCE_GROUPE_MOIS,
    F_PRESENCE_GROUPE_SCRUTINS,
    F_PRESENCE_GROUPE_SEANCE,
} from "@/app/(ui)/_shared/statistics/presence/presence-formules";
import {F_GROUPE_COMPARAISON} from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/activite/presence.formules";
import type {GroupeParams} from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/groupe-params.types";

const CARDS = {
    'kpi-presence-taux': {displayType: 'kpi-card'},
    'kpi-presence-seance': {displayType: 'kpi-card'},
    'kpi-presence-commission': {displayType: 'kpi-card'},
    'kpi-presence-scrutins': {displayType: 'kpi-card'},
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    'chart-presence-comparaison': {
        title: "Comparé à l'Assemblée (en %)",
        subtitle: 'Taux de présence et ses composantes, sur la législature affichée',
        theme: 'presence',
        displayType: 'bar-multi',
    },
    'chart-presence-evolution': {
        title: 'Taux de présence, mois par mois (en %)',
        theme: 'presence',
        displayType: 'line',
    },
    'chart-presence-annee-parlementaire': {
        title: 'Jours de présence par mois, par année parlementaire',
        subtitle: 'Moyenne par membre, du 1er octobre au 30 septembre',
        theme: 'presence',
        displayType: 'bar',
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");

/**
 * Non-inscrits : pas un groupe politique, exclus des taux et du classement
 * des groupes (vues agg_groupes_presence) ; seule leur courbe mensuelle existe.
 */
function noteNonInscrits(code: string | undefined): string | undefined {
    return code?.startsWith('NI')
        ? "Les non-inscrits ne forment pas un groupe politique : ils n'ont ni taux ni classement, seule leur courbe mensuelle est calculée"
        : undefined;
}

/**
 * Législature du sélecteur : mêmes stats que le mode avancé (`groupes.presence*`),
 * comparées à toute l'Assemblée (`acteurs.presence-moyenne`).
 */
export const GROUPE_PRESENCE_SECTION = defineSection({
    id: 'presence',
    label: 'Présence',
    icon: Gauge,
    description: "En séance, en commission et aux scrutins sur cette législature, comparé à l'ensemble des députés",
    cols: 4,
    mobileCols: 2,
    lazy: true,
    fetch: async ({code: groupe, legislature}: GroupeParams) => {
        const legislatureSeule = {filters: {legislature}};

        const [taux, composantes, evolution, annees, assemblee] = await Promise.all([
            lireStat(statisticsGateway.fetchStat("groupes", "presence", legislatureSeule)),
            lireStat(statisticsGateway.fetchStat("groupes", "presence-composantes", legislatureSeule)),
            lireStat(statisticsGateway.fetchStat("groupes", "presence-evolution", {entityId: groupe, ...legislatureSeule})),
            lireStat(statisticsGateway.fetchStat("groupes", "presence-annee-parlementaire", legislatureSeule)),
            lireStat(statisticsGateway.fetchStat("acteurs", "presence-moyenne", legislatureSeule)),
        ]);

        const valeurs = valeursGroupe(composantes, taux, groupe);
        const classement = [...itemsOf(taux)].sort((a, b) => b.value - a.value);
        const rang = classement.findIndex((i) => i.label === groupe) + 1;

        return {
            'presence-avertissement': {code: groupe, rang, nbGroupes: classement.length},
            'kpi-presence-taux': {data: {label: rang > 0 ? `taux de présence · ${rang}ᵉ groupe sur ${classement.length}` : 'taux de présence', value: pct(valeurs.get(CLE_TAUX))}},
            'kpi-presence-seance': {data: {label: 'présence en séance', value: pct(valeurs.get('En séance'))}},
            'kpi-presence-commission': {data: {label: 'présence en commission', value: pct(valeurs.get('En commission'))}},
            'kpi-presence-scrutins': {data: {label: 'participation aux scrutins', value: pct(valeurs.get('Participation aux scrutins'))}},
            'chart-presence-comparaison': comparaison([
                {nom: `Groupe ${groupe}`, valeurs},
                {nom: 'Assemblée', valeurs: valeursComposantes(assemblee)},
            ]),
            'chart-presence-evolution': {data: pointsOf(evolution)},
            'chart-presence-annee-parlementaire': {
                data: seriesOf(annees).find((s) => s.name === groupe)?.items ?? [],
            },
        };
    },
    blocks: [
        {
            type: 'paragraph',
            colSpan: 4,
            dataId: 'presence-avertissement',
            render: (data) => avertissementPresence(noteNonInscrits(data?.code)),
        },
        {type: 'card', colSpan: 1, config: card('kpi-presence-taux')},
        {type: 'card', colSpan: 1, config: card('kpi-presence-seance')},
        {type: 'card', colSpan: 1, config: card('kpi-presence-commission')},
        {type: 'card', colSpan: 1, config: card('kpi-presence-scrutins')},
        // Rangée de 4 KPI : un seul accordéon sur toute la largeur.
        {type: 'formulas', colSpan: 4, formulas: [F_PRESENCE_GROUPE, F_PRESENCE_GROUPE_SEANCE, F_PRESENCE_GROUPE_COMMISSION, F_PRESENCE_GROUPE_SCRUTINS]},
        {type: 'chart', colSpan: 4, config: chart('chart-presence-comparaison'), formulas: [F_GROUPE_COMPARAISON]},
        {type: 'chart', colSpan: 2, config: chart('chart-presence-evolution'), formulas: [F_PRESENCE_GROUPE_MOIS]},
        {type: 'chart', colSpan: 2, config: chart('chart-presence-annee-parlementaire'), formulas: [F_PRESENCE_GROUPE_ANNEE]},
    ],
});
