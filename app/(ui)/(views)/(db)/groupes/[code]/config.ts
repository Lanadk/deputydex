import {Calculator, CalendarDays, Gauge, Users, Vote} from "lucide-react";
import {MdOutlineGroups2} from "react-icons/md";
import {activityCalendar, card, chart, table} from "@/app/(ui)/(views)/(db)/groupes/[code]/registry";
import {PageSection} from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";
import {TabDefinition} from "@/app/(ui)/component-library/template/sections/tab-section/tab.types";
import {defineSection} from "@/app/(ui)/component-library/template/sections/block-section/define-section";
import {groupesGateway} from "@/app/(ui)/gateways/groupes/groupes.gateway";
import {GROUPE_MEMBERS_SORT_OPTIONS} from "@/app/domains/groupes/filters/groupe-members.filters";
import {GroupeCompositionDTO, GroupeExtremeAge} from "@/app/domains/groupes/dto/groupe-composition.dto";
import {formatValue, VALEUR_ABSENTE} from "@/app/_shared/utils/number";
import {GroupeCohesionDTO} from "@/app/domains/groupes/dto/groupe-cohesion.dto";
import {ParagraphItem} from "@/app/(ui)/component-library/template/sections/block-section/block-section-renderer";
import {GroupeComportementDTO} from "@/app/domains/groupes/dto/groupe-comportement.dto";
import {GroupeVotesBilanDTO} from "@/app/domains/groupes/dto/groupe-votes-bilan.dto";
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
import {F_GROUPE_COMPARAISON} from "@/app/(ui)/(views)/(db)/groupes/[code]/presence.formules";
import {
    F_GROUPE_SCRUTINS_PARTICIPES,
    F_GROUPE_VOTES_ABSENTS,
    F_GROUPE_VOTES_POSITION,
} from "@/app/(ui)/(views)/(db)/groupes/[code]/votes-bilan.formules";
import {totalPositions, votesExprimes} from "@/app/domains/groupes/votes-bilan";
import {
    bilanGroupeChart,
    nombre,
    partDesPositions,
    scrutinsParticipes,
} from "@/app/(ui)/_shared/statistics/votes-bilan/votes-bilan.helpers";
import {
    F_PRESENCE_GROUPE,
    F_PRESENCE_GROUPE_ANNEE,
    F_PRESENCE_GROUPE_COMMISSION,
    F_PRESENCE_GROUPE_MOIS,
    F_PRESENCE_GROUPE_SCRUTINS,
    F_PRESENCE_GROUPE_SEANCE,
} from "@/app/(ui)/_shared/statistics/presence/presence-formules";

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

export const sampleData = [
    {date: '2024-01-01', count: 0, level: 0},
    {date: '2024-01-15', count: 5, level: 2},
    {date: '2024-02-10', count: 8, level: 2},
    {date: '2024-03-05', count: 12, level: 3},
    {date: '2024-03-06', count: 10, level: 3},
    {date: '2024-03-08', count: 5, level: 3},
    {date: '2024-04-20', count: 16, level: 4},
    {date: '2024-05-12', count: 3, level: 1},
    {date: '2024-06-23', count: 2, level: 1},
    {date: '2024-07-18', count: 9, level: 3},
    {date: '2024-08-02', count: 16, level: 4},
    {date: '2024-09-14', count: 7, level: 2},
    {date: '2024-10-25', count: 14, level: 3},
    {date: '2024-11-29', count: 11, level: 3},
    {date: '2024-12-31', count: 0, level: 0},
];

/** Params passés aux sections par la page (`groupe-page-client.tsx`). */
type GroupeParams = { code: string; legislature: number };

/** Les sections de la fiche, rangées ensuite en onglets (`GROUPE_ONGLETS`). */
const SECTIONS: PageSection[] = [
    defineSection({
        id: 'groupe-activity',
        label: 'Activité du groupe',
        icon: CalendarDays,
        description: "Consulter l'activité du groupe parlementaire sur la derniere année",
        cols: 4,
        lazy: true,
        fetch: async ({ code, legislature }: GroupeParams) => {
            const data = await groupesGateway.getGroupeActivityCalendar(
                code,
                legislature
            );

            return {
                'groupe-activity-calendar': {
                    data,
                },
            };
        },
        actions: {
            onActivityClick: async ({ date, code, legislature }) => {
                return groupesGateway.getGroupeActivityCalendarDetails(
                    code,
                    legislature,
                    date
                );
            }
        },
        blocks: [
            {
                type: 'activity-calendar',
                colSpan: 4,
                config: activityCalendar('groupe-activity-calendar')
            }
        ],
    }),
    defineSection({
        id: 'groupe-composition',
        label: 'Composition du groupe',
        icon: Users,
        description: "Membres du groupe : effectif, parité, âge et professions",
        cols: 4,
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
                'kpi-deputy-parity': {
                    data: {
                        title: 'Parité',
                        maxValue: 100,
                        items: parite ? [
                            {label: 'Femmes', value: parite.femme, displayValue: formatValue(parite.femme, {suffix: '%'}), color: 'var(--chart-2)'},
                            {label: 'Hommes', value: parite.homme, displayValue: formatValue(parite.homme, {suffix: '%'}), color: 'var(--chart-1)'},
                        ] : [],
                        footer: `${formatValue(parite?.femme, {suffix: '%'})} de femmes dans le groupe`,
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
    }),
    // ── Présence ────────────────────────────────────────────────────────────
    // Législature du sélecteur : mêmes stats que le mode avancé (`groupes.presence*`),
    // comparées à toute l'Assemblée (`acteurs.presence-moyenne`).
    defineSection({
        id: 'presence',
        label: 'Présence',
        icon: Gauge,
        description: "En séance, en commission et aux scrutins sur cette législature, comparé à l'ensemble des députés",
        cols: 4,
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
    }),
    defineSection({
        id: 'groupe-members',
        label: 'Membres du groupe',
        icon: MdOutlineGroups2,
        description: 'Parcourer la liste de tous les membres du groupe parlementaire',
        cols: 4,
        lazy: true,
        fetch: async ({code, legislature}: GroupeParams) => {
            const members = await groupesGateway.getGroupeMembers(code, legislature);
            return { 'groupe-members-table': members };
        },
        blocks: [
            {
                type: "table",
                colSpan: 4,
                ...table("groupe-members-table"),
                title: "Membres du groupe",
                subtitle: "Cliquer sur un député pour voir sa fiche",
                filter: {
                    sortOptions: GROUPE_MEMBERS_SORT_OPTIONS,
                    filterFields: undefined,
                    applyMode: "auto",
                },
                export: undefined,
            }
        ],
    }),
    defineSection({
        id: 'votes-cohesion',
        label: 'Votes et cohésion',
        description: 'Positions de vote du groupe et cohésion de ses membres',
        icon: Vote,
        cols: 4,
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
    }),
    defineSection({
        id: 'votes-bilan',
        label: 'Bilan des votes',
        description: "Combien de fois ses membres ont voté pour, contre, se sont abstenus, étaient non-votants ou absents, et à combien de scrutins le groupe a pris part",
        icon: Calculator,
        cols: 4,
        lazy: true,
        fetch: async ({code, legislature}: GroupeParams) => {
            const bilan: GroupeVotesBilanDTO = await groupesGateway.getGroupeVotesBilan(code, legislature);
            const kpi = (label: string, value: string) => ({data: {label, value}});
            return {
                'kpi-bilan-scrutins-participes': kpi('scrutins participés', scrutinsParticipes(bilan)),
                'kpi-bilan-pour': kpi('votes pour', nombre(bilan.pour)),
                'kpi-bilan-contre': kpi('votes contre', nombre(bilan.contre)),
                'kpi-bilan-abstention': kpi('abstentions', nombre(bilan.abstention)),
                'kpi-bilan-exprimes': kpi('votes exprimés', nombre(votesExprimes(bilan))),
                'kpi-bilan-non-votant': kpi('non-votants', nombre(bilan.nonVotant)),
                'kpi-bilan-absent': kpi(`absences · ${partDesPositions(bilan, bilan.absent)} des positions`, nombre(bilan.absent)),
                'kpi-bilan-total': kpi('positions au total', nombre(totalPositions(bilan))),
                'chart-bilan-votes-groupe': {data: bilanGroupeChart(bilan)},
            };
        },
        blocks: [
            {type: 'card', colSpan: 1, config: card('kpi-bilan-scrutins-participes')},
            {type: 'card', colSpan: 1, config: card('kpi-bilan-pour')},
            {type: 'card', colSpan: 1, config: card('kpi-bilan-contre')},
            {type: 'card', colSpan: 1, config: card('kpi-bilan-abstention')},
            {type: 'card', colSpan: 1, config: card('kpi-bilan-exprimes')},
            {type: 'card', colSpan: 1, config: card('kpi-bilan-non-votant')},
            {type: 'card', colSpan: 1, config: card('kpi-bilan-absent')},
            {type: 'card', colSpan: 1, config: card('kpi-bilan-total')},
            {type: 'formulas', colSpan: 4, formulas: [F_GROUPE_SCRUTINS_PARTICIPES, F_GROUPE_VOTES_POSITION, F_GROUPE_VOTES_ABSENTS]},
            {type: 'chart', colSpan: 4, config: chart('chart-bilan-votes-groupe')},
        ],
    }),
    defineSection({
        id: 'comportement-politique',
        label: 'Comportement politique',
        description: 'Participation, proximité avec les autres groupes et évolution des votes',
        icon: Vote,
        cols: 4,
        lazy: true,
        fetch: async ({code, legislature: leg}: GroupeParams) => {
            const comportement: GroupeComportementDTO = await groupesGateway.getGroupeComportement(code, leg);
            return {
                'chart-evolution-participation-legislature': {
                    data: (comportement.evolutionParticipationLegislature?? []).map(d => ({
                        label: d.key,
                        value: d.value
                    })),
                }
            };
        },
        blocks: [
            {type: 'chart', colSpan: 4, config: chart('chart-evolution-participation-legislature')},
        ]
    }),
];

const sections = (...ids: string[]): PageSection[] => ids.map((id) => {
    const section = SECTIONS.find((s) => s.id === id);
    if (!section) throw new Error(`Fiche groupe : section « ${id} » inconnue`);
    return section;
});

/**
 * Fiche groupe : un onglet par thème, comme la fiche député, chacun découpé en
 * sections (ses sous-thèmes, listés dans la nav latérale de l'onglet).
 */
export const GROUPE_ONGLETS: TabDefinition<PageSection>[] = [
    {id: 'composition', label: 'Composition', icon: Users, sections: sections('groupe-composition', 'groupe-members')},
    {id: 'activite', label: 'Activité et présence', icon: CalendarDays, sections: sections('groupe-activity', 'presence')},
    {id: 'votes', label: 'Votes', icon: Vote, sections: sections('votes-cohesion', 'votes-bilan', 'comportement-politique')},
];

/** Toutes les sections, à plat (chargement de la fiche : on attend chacune). */
export const GROUPES_SECTIONS: PageSection[] = GROUPE_ONGLETS.flatMap((onglet) => onglet.sections);