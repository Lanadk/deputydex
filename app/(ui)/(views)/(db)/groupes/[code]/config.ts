import {Calculator, CalendarDays, Gauge, Trophy, Users, Vote} from "lucide-react";
import {MdOutlineGroups2} from "react-icons/md";
import {activityCalendar, card, chart, table} from "@/app/(ui)/(views)/(db)/groupes/[code]/registry";
import {PageSection} from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";
import {TabDefinition} from "@/app/(ui)/component-library/template/sections/tab-section/tab.types";
import {F_GROUPE_SCORE, scoreGroupeApercu} from "@/app/(ui)/(views)/(db)/groupes/[code]/score";
import {badgesGroupeApercu} from "@/app/(ui)/(views)/(db)/groupes/[code]/badges";
import {verdictScore} from "@/app/(ui)/(views)/(db)/deputes/[uid]/score";
import {BlockDataWrapper, SectionBlock} from "@/app/(ui)/component-library/template/sections/block-section/block-section-renderer";
import {groupesGateways} from "@/app/(ui)/gateways/groupes/groupes.gateway";
import {GroupeMembersDTO} from "@/app/domains/groupes/dto/groupe-members.dto";
import {GROUPE_MEMBERS_SORT_OPTIONS} from "@/app/domains/groupes/filters/groupe-members.filters";
import {GroupeCompositionDTO} from "@/app/domains/groupes/dto/groupe-composition.dto";
import {GroupeCohesionDTO} from "@/app/domains/groupes/dto/groupe-cohesion.dto";
import {GroupeComportementDTO} from "@/app/domains/groupes/dto/groupe-comportement.dto";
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
import {GroupeVotesBilanDTO} from "@/app/domains/groupes/dto/groupe-votes-bilan.dto";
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

/** Les sections de la fiche, rangées ensuite en onglets (`GROUPE_ONGLETS`). */
const SECTIONS: PageSection[] = [
    // Carte « centre » du groupe (toit bleu clair) : score à gauche, badges à droite,
    // détail du score dessous — la carte d'arène du député, au ton du groupe.
    // Score et badges : maquettes (score.ts, badges.ts) en attendant deputydex-data.
    {
        id: 'groupe-arene',
        label: 'Score et badges',
        icon: Trophy,
        description: "Son score pour en avoir une première idée, et les badges qu'il a obtenus sur cette législature",
        cols: 4,
        lazy: false,
        gatewayFn: async () => {
            const score = scoreGroupeApercu();
            return {
                'card-arene-groupe': {
                    data: {
                        title: 'Centre du groupe · aperçu',
                        tone: 'centre',
                        badges: badgesGroupeApercu(),
                        badgeSize: 80,
                        showLabels: true,
                        score: {
                            title: 'Score',
                            score: score.score,
                            verdict: verdictScore(score.score),
                            caption: score.percentile != null ? `Mieux que ${score.percentile} % des groupes de la législature` : undefined,
                            badge: score.apercu ? 'Aperçu' : undefined,
                        },
                        details: {
                            title: 'Détail du score',
                            items: score.composantes,
                            footer: score.apercu
                                ? 'Aperçu : composantes, poids et valeurs fictifs, en attendant le calcul réel du score.'
                                : 'Chaque composante apporte poids × sous-score ÷ 100 points ; leur somme donne le score.',
                        },
                        // Données fictives : zones légèrement floutées, comme sur la fiche député.
                        comingSoon: {blur: 3},
                    },
                },
            } as unknown as Record<string, BlockDataWrapper>;
        },
        blocks: [
            {type: 'card', colSpan: 4, config: card('card-arene-groupe'), formulas: [F_GROUPE_SCORE]},
        ],
    },
    {
        id: 'groupe-activity',
        label: 'Activité du groupe',
        icon: CalendarDays,
        description: "Consulter l'activité du groupe parlementaire sur la derniere année",
        cols: 4,
        lazy: false,
        gatewayFn: async ({ code, legislature }) => {
            const data = await groupesGateways.getGroupeActivityCalendar(
                code as string,
                legislature as number
            );

            return {
                'groupe-activity-calendar': {
                    data,
                },
            };
        },
        actions: {
            onActivityClick: async ({ date, code, legislature }) => {
                return groupesGateways.getGroupeActivityCalendarDetails(
                    code as string,
                    legislature as number,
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
    },
    {
        id: 'groupe-composition',
        label: 'Composition du groupe',
        icon: Users,
        description: "Membres du groupe : effectif, parité, âge et professions",
        cols: 4,
        lazy: false,
        gatewayFn: async ({code, legislature}: Record<string, unknown>) => {
            const composition: GroupeCompositionDTO = await groupesGateways.getGroupeComposition(code as string, legislature as number);

            return {
                'kpi-extreme-plus-age': {
                    data: {
                        label: 'Député le plus âgé',
                        value: composition.groupeExtremes?.plusAge
                            ? `${composition.groupeExtremes.plusAge.nom} (${composition.groupeExtremes.plusAge.age} ans)`
                            : '-',
                    }
                },
                'kpi-extreme-plus-jeune': {
                    data: {
                        label: 'Député le plus jeune',
                        value: composition.groupeExtremes?.plusJeune
                            ? `${composition.groupeExtremes.plusJeune.nom} (${composition.groupeExtremes.plusJeune.age} ans)`
                            : '-',
                    }
                },
                'kpi-actif-members': {
                    data: {label: 'membres actifs', value: composition.groupeCountActifMembers ?? 0}
                },
                'kpi-age-average': {
                    data: {label: 'âge moyen', value: composition.groupeAverageMemberAge ?? 0}
                },
                'kpi-femmes-percent': {
                    data: {label: 'de femmes', value: `${composition.groupeAverageFemmePercent ?? 0}%`}
                },
                'kpi-deputy-seniority': {
                    data: {label: 'mandat cumulé moyen', value: `${composition.groupeAverageCumulatedMandat ?? 0} ans`}
                },
                'kpi-deputy-tranche-age': {
                    data: {
                        title: 'Tranche d\'âge des députés',
                        maxValue: Math.max(...(composition.groupeTrancheAge ?? []).map(d => d.acteursCount), 1),
                        items: (composition.groupeTrancheAge ?? []).map(d => ({
                            label: d.label,
                            value: d.acteursCount,
                        })),
                    },
                },
                'kpi-deputy-location-from-election': {
                    data: {
                        title: 'Top départements élection',
                        maxValue: Math.max(...(composition.groupeTopDepartementsElection ?? []).map(d => d.count), 1),
                        items: (composition.groupeTopDepartementsElection ?? []).map(d => ({
                            label: d.label,
                            value: d.count,
                        })),
                    },
                },
                'kpi-deputy-location-from-birth-dep': {
                    data: {
                        title: 'Top départements de naissance',
                        maxValue: Math.max(...(composition.groupeTopDepartementsNaissance ?? []).map(d => d.count), 1),
                        items: (composition.groupeTopDepartementsNaissance ?? []).map(d => ({
                            label: d.label,
                            value: d.count,
                        })),
                    },
                },
                'kpi-deputy-location-from-birth-pays': {
                    data: {
                        title: 'Top Pays de naissance',
                        maxValue: Math.max(...(composition.groupeTopPaysNaissance ?? []).map(d => d.count), 1),
                        items: (composition.groupeTopPaysNaissance ?? []).map(d => ({
                            label: d.label,
                            value: d.count,
                        })),
                    },
                },
                'kpi-deputy-parity': {
                    data: {
                        title: 'Parité',
                        maxValue: 100,
                        items: [
                            {label: 'Femmes', value: composition.groupeParite.femme, displayValue: `${composition.groupeParite.femme}%`},
                            {label: 'Hommes', value: composition.groupeParite.homme, displayValue: `${composition.groupeParite.homme}%`, color: '#93c5fd'},
                        ],
                        footer: `${composition.groupeParite.femme}% de femmes dans le groupe`,
                    },
                },
                'chart-deputy-parity': {
                    type: 'donut',
                    data: [
                        {label: 'Hommes', value: composition.groupeParite.homme},
                        {label: 'Femmes', value: composition.groupeParite.femme}
                    ]
                },
                'chart-groupe-professions-familles': {
                    type: 'bar',
                    data: (composition.groupeProfessionFamilles?.data ?? []).map(d => ({
                        label: d.label,
                        value: d.acteursCount,
                    })),
                },
                'chart-groupe-professions-gaterorie': {
                    type: 'bar',
                    data: (composition.groupeProfessionCategories?.data ?? []).map(d => ({
                        label: d.label,
                        value: d.acteursCount,
                    })),
                },
            } as unknown as Record<string, BlockDataWrapper>;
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
            {type: 'chart', colSpan: 4, config: chart('chart-groupe-professions-gaterorie')},
        ],
    },
    // ── Présence ────────────────────────────────────────────────────────────
    // Législature du sélecteur : mêmes stats que le mode avancé (`groupes.presence*`),
    // comparées à toute l'Assemblée (`acteurs.presence-moyenne`).
    {
        id: 'presence',
        label: 'Présence',
        icon: Gauge,
        description: "En séance, en commission et aux scrutins sur cette législature, comparé à l'ensemble des députés",
        cols: 4,
        lazy: false,
        gatewayFn: async ({code, legislature}: Record<string, unknown>) => {
            const groupe = code as string;
            const legislatureSeule = {filters: {legislature: legislature as number}};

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
            } as unknown as Record<string, BlockDataWrapper>;
        },
        blocks: [
            {
                type: 'paragraph',
                colSpan: 4,
                dataId: 'presence-avertissement',
                render: (data) => avertissementPresence(noteNonInscrits((data as {code?: string} | undefined)?.code)),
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
    },
    {
        id: 'groupe-members',
        label: 'Membres du groupe',
        icon: MdOutlineGroups2,
        description: 'Parcourer la liste de tous les membres du groupe parlementaire',
        cols: 4,
        lazy: false,
        gatewayFn: async ({code, legislature}: Record<string, unknown>) => {
            const members = await groupesGateways.getGroupeMembers(code as string, legislature as number);
            return { 'groupe-members-table': members } as Record<string, BlockDataWrapper>;
        },
        blocks: [
            {
                type: "table" as const,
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
            } satisfies SectionBlock<GroupeMembersDTO>
        ],
    },
    {
        id: 'votes-cohesion',
        label: 'Votes et cohésion',
        description: 'Positions de vote du groupe et cohésion de ses membres',
        icon: Vote,
        cols: 4,
        lazy: false,
        gatewayFn: async ({code, legislature}: Record<string, unknown>) => {
            const leg = legislature as number;
            const cohesion: GroupeCohesionDTO = await groupesGateways.getGroupeCohesion(code as string, leg);
            return {
                'kpi-groupe-vote-cohesion': {
                    data: {
                        label: 'taux de cohésion',
                        value: cohesion.tauxCohesionLegislature != null ? `${cohesion.tauxCohesionLegislature}%` : '-',
                    }
                },
                'kpi-groupe-nb-scrutins-legislature': {
                    data: {
                        label: 'scrutins de la législature',
                        value: cohesion.nbScrutinsCouverts ?? '-',
                    }
                },
                'kpi-groupe-average-scruttin-presence-legislature': {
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
                //'kpi-last-votes': { //TODO fix le composant
                   // data: {
                     //   title: '5 derniers scrutins',
                      //  items: [
                            //{label: 'PLF 2025 — amendement art. 12', badge: {text: 'Pour', variant: 'primary'}},
                            //{label: 'Motion de censure — 15 jan.', badge: {text: 'Contre', variant: 'secondary'}},
                          //  {label: 'Texte retraites — art. 7', badge: {text: 'Pour', variant: 'primary'}},
                        //    {label: 'Loi immigration — vote final', badge: {text: 'Abst.', variant: 'tertiary'}},
                      //      {label: 'Budget sécu. — art. 3', badge: {text: 'Pour', variant: 'primary'}},
                    //    ] satisfies SummaryListItem[],
                  //  },
                //},
                'chart-evolution-cohesion-legislature': {
                    type: 'line',
                    data: (cohesion.evolutionCohesionLegislature?? []).map(d => ({
                        label: d.key,
                        value: d.value
                    })),
                }
            } as unknown as Record<string, BlockDataWrapper>;
        },
        blocks: [
            {type: 'card', colSpan: 1, config: card('kpi-groupe-vote-cohesion')},
            {type: 'card', colSpan: 1, config: card('kpi-groupe-nb-scrutins-legislature')},
            {type: 'card', colSpan: 1, config: card('kpi-groupe-average-scruttin-presence-legislature')},
            {type: 'card', colSpan: 1, config: card('kpi-groupe-gouvernement-proximity')},
            {type: 'chart', colSpan: 4, config: chart('chart-evolution-cohesion-legislature')},
            {type: 'card', colSpan: 2, config: card('kpi-last-votes')},
        ],
    },
    {
        id: 'votes-bilan',
        label: 'Bilan des votes',
        description: "Combien de fois ses membres ont voté pour, contre, se sont abstenus, étaient non-votants ou absents, et à combien de scrutins le groupe a pris part",
        icon: Calculator,
        cols: 4,
        lazy: false,
        gatewayFn: async ({code, legislature}: Record<string, unknown>) => {
            const bilan: GroupeVotesBilanDTO = await groupesGateways.getGroupeVotesBilan(code as string, legislature as number);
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
            } as unknown as Record<string, BlockDataWrapper>;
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
    },
    {
        id: 'comportement-politique',
        label: 'Comportement politique',
        description: 'Participation, proximité avec les autres groupes et évolution des votes',
        icon: Vote,
        cols: 4,
        lazy: false,
        gatewayFn: async ({code, legislature}: Record<string, unknown>) => {
            const leg = legislature as number;
            const comportement: GroupeComportementDTO = await groupesGateways.getGroupeComportement(code as string, leg);
            return {
                'chart-evolution-participation-legislature': {
                    type: 'line',
                    data: (comportement.evolutionParticipationLegislature?? []).map(d => ({
                        label: d.key,
                        value: d.value
                    })),
                }
            } as unknown as Record<string, BlockDataWrapper>;
        },
        blocks: [
            {type: 'chart', colSpan: 4, config: chart('chart-evolution-participation-legislature')},
        ]
    },
];

const sections = (...ids: string[]): PageSection[] => ids.map((id) => {
    const section = SECTIONS.find((s) => s.id === id);
    if (!section) throw new Error(`Fiche groupe : section « ${id} » inconnue`);
    return section;
});

/**
 * Fiche groupe : un onglet par thème, comme la fiche député, chacun découpé en
 * sections (ses sous-thèmes, listés dans la nav latérale de l'onglet dès qu'il y en a deux).
 */
export const GROUPE_ONGLETS: TabDefinition<PageSection>[] = [
    {id: 'score', label: 'Score', icon: Trophy, sections: sections('groupe-arene')},
    {id: 'composition', label: 'Composition', icon: Users, sections: sections('groupe-composition', 'groupe-members')},
    {id: 'activite', label: 'Activité et présence', icon: CalendarDays, sections: sections('groupe-activity', 'presence')},
    {id: 'votes', label: 'Votes', icon: Vote, sections: sections('votes-cohesion', 'votes-bilan', 'comportement-politique')},
];

/** Toutes les sections, à plat (chargement de la fiche : on attend chacune). */
export const GROUPES_SECTIONS: PageSection[] = GROUPE_ONGLETS.flatMap((onglet) => onglet.sections);