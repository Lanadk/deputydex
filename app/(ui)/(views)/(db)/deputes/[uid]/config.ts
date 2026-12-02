import { BookOpen, CalendarDays, CalendarRange, FileText, Gauge, History, Landmark, ListChecks, TrendingUp, Trophy, UserRound, Vote, Wallet } from "lucide-react";
import { remunerationGateway } from "@/app/(ui)/gateways/remuneration/remuneration.gateway";
import { DeputeRemunerationSessionDTO } from "@/app/domains/remuneration/dto/remuneration.dto";
import {
    avertissementRemuneration,
    compositionMensuelle,
    euros,
    explicationRetenues,
    retenueSessionCourante,
    sessionExemple,
} from "@/app/(ui)/_shared/statistics/remuneration/remuneration-section.helpers";
import { F_REMUNERATION_BRUT, F_REMUNERATION_RETENUE } from "@/app/(ui)/_shared/statistics/remuneration/remuneration-formules";
import { formatNombreFr } from "@/app/_shared/utils/number";
import { activityCalendar, card, chart, dossierList, table } from "@/app/(ui)/(views)/(db)/deputes/[uid]/registry";
import { PageSection } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";
import { TabDefinition } from "@/app/(ui)/component-library/template/sections/tab-section/tab.types";
import { BlockDataWrapper, SectionBlock } from "@/app/(ui)/component-library/template/sections/block-section/block-section-renderer";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import {
    avertissementPresence,
    comparaison,
    lireStat,
    pct,
    pointsOf,
    sansPrefixe,
    seriesOf,
    valeursComposantes,
    valeursGroupe,
} from "@/app/(ui)/_shared/statistics/presence/presence-section.helpers";
import { formatDateOnlyFr } from "@/app/_shared/utils/date";
import { DeputeMandatDTO } from "@/app/domains/deputes/dto/depute-mandat.dto";
import { DeputeRecentVoteDTO } from "@/app/domains/deputes/dto/depute-recent-vote.dto";
import { DeputeDossierContributionDTO } from "@/app/domains/deputes/dto/depute-dossier-contribution.dto";
import {
    F_COMPARAISON,
    F_DEPUTE_ANNEE_MANDAT,
    F_DEPUTE_COMMISSION,
    F_DEPUTE_JOURS_MOIS,
    F_DEPUTE_SCRUTINS,
    F_DEPUTE_SEANCE,
    F_DEPUTE_SOURCES,
    F_DEPUTE_TAUX,
    F_DEPUTE_TAUX_MOIS,
} from "@/app/(ui)/(views)/(db)/deputes/[uid]/presence.formules";
import { F_DEPUTE_PARTICIPATION_VOTES } from "@/app/(ui)/(views)/(db)/deputes/[uid]/votes.formules";
import { F_DEPUTE_SCORE, scoreDeputeApercu, verdictScore } from "@/app/(ui)/(views)/(db)/deputes/[uid]/score";
import { badgesDeputeApercu } from "@/app/(ui)/(views)/(db)/deputes/[uid]/badges";

// ── Profil ──────────────────────────────────────────────────────────────────
// Carte d'arène du député : score à gauche, badges à droite, détail du score
// dessous (ArenaBadgeCaseLib). Score et badges : maquettes (`scoreDeputeApercu`,
// voir score.ts ; `badgesDeputeApercu`, voir badges.ts) en attendant les
// données de deputydex-data.

const PROFIL: PageSection[] = [
    {
        id: "profil-arene",
        label: "Score et badges",
        icon: Trophy,
        description: "Son score pour en avoir une première idée, et les badges qu'il a obtenus sur cette législature",
        cols: 4,
        lazy: true,
        gatewayFn: async () => {
            const score = scoreDeputeApercu();
            return {
                "card-arene-depute": {
                    data: {
                        title: "Arène du député · aperçu",
                        badges: badgesDeputeApercu(),
                        badgeSize: 80,
                        showLabels: true,
                        score: {
                            title: "Score",
                            score: score.score,
                            verdict: verdictScore(score.score),
                            caption: score.percentile != null ? `Mieux que ${score.percentile} % des députés de la législature` : undefined,
                            badge: score.apercu ? "Aperçu" : undefined,
                        },
                        details: {
                            title: "Détail du score",
                            items: score.composantes,
                            footer: score.apercu
                                ? "Aperçu : composantes, poids et valeurs fictifs, en attendant le calcul réel du score."
                                : "Chaque composante apporte poids × sous-score ÷ 100 points ; leur somme donne le score.",
                        },
                        // Données fictives : les trois zones légèrement floutées (on devine
                        // la carte) tant que score et badges ne viennent pas de deputydex-data.
                        comingSoon: { blur: 3 },
                    },
                },
            } as unknown as Record<string, BlockDataWrapper>;
        },
        blocks: [
            { type: "card", colSpan: 4, config: card("card-arene-depute"), formulas: [F_DEPUTE_SCORE] },
        ],
    },
    {
        id: "remuneration",
        label: "Rémunération estimée",
        icon: Wallet,
        description: "Ce qu'il touche en brut, par mois et par an, ses indemnités de fonction et les retenues pour absence aux votes solennels",
        cols: 4,
        lazy: true,
        gatewayFn: async ({ uid, legislature }: Record<string, unknown>) => {
            const leg = legislature as number;
            const [remuneration, groupes, assemblee, identite] = await Promise.all([
                remunerationGateway.getDeputeRemuneration(uid as string, leg),
                // Comparaisons : un complément, la section s'affiche sans elles.
                remunerationGateway.getGroupesRemuneration(leg).catch(() => []),
                remunerationGateway.getAssembleeRemuneration(leg).catch(() => null),
                deputesGateway.getDeputeIdentity(uid as string, leg).catch(() => null),
            ]);
            const kpi = (label: string, value: string | number) => ({ data: { label, value } });
            const groupe = groupes.find((g) => g.groupeCode === identite?.groupeCode) ?? null;
            const { mensuel, cumul } = remuneration;

            return {
                "remuneration-avertissement": {},
                "kpi-remuneration-mensuel": kpi(remuneration.enMandat ? "brut par mois, aujourd'hui" : "brut par mois, en fin de mandat", euros(mensuel.brut, { centimes: true })),
                "kpi-remuneration-annuel": kpi("brut par an, à ce rythme", euros(remuneration.brutAnnuel)),
                "kpi-remuneration-moyen": kpi(`brut mensuel moyen sur la ${leg}ᵉ législature`, euros(remuneration.brutMensuelMoyen)),
                "kpi-remuneration-cumul": kpi(`brut cumulé sur ${formatNombreFr(remuneration.moisMandat, { max: 1 })} mois de mandat`, euros(cumul.brut)),
                "kpi-remuneration-fonctions": kpi(
                    remuneration.fonctionsActuelles.length > 0 ? `indemnité de fonction spéciale · ${remuneration.fonctionsActuelles.join(", ")}` : "indemnité de fonction spéciale · aucune fonction rémunérée",
                    euros(mensuel.indemnitesSpeciales)
                ),
                "kpi-remuneration-retenue": kpi(`retenue par mois · ${retenueSessionCourante(remuneration)}`, mensuel.retenue > 0 ? `− ${euros(mensuel.retenue)}` : "0 €"),
                "kpi-remuneration-retenues-cumul": kpi("retenues cumulées sur la législature", cumul.retenues > 0 ? `− ${euros(cumul.retenues)}` : "0 €"),
                "kpi-remuneration-sessions": kpi("sessions avec retenue", `${remuneration.sessionsAvecRetenue} sur ${remuneration.sessions.filter((s) => s.scrutinsSolennels > 0).length}`),
                "kpi-remuneration-composition": { data: compositionMensuelle(mensuel) },
                "chart-remuneration-mois": { data: remuneration.mois.map((m) => ({ label: m.mois, value: m.brut })) },
                "chart-remuneration-comparaison": {
                    data: [
                        { label: "Ce député", value: remuneration.brutMensuelMoyen },
                        ...(groupe ? [{ label: `Groupe ${groupe.groupeCode}`, value: groupe.brutMensuelMoyen }] : []),
                        ...(assemblee ? [{ label: "Assemblée", value: assemblee.brutMensuelMoyen }] : []),
                    ],
                },
                "remuneration-seuils": {
                    indemniteFonction: mensuel.indemniteFonction,
                    exemple: sessionExemple(remuneration.sessions, (s) => s.scrutinsSolennels - s.nonVotesStatutaires),
                },
                "depute-remuneration-sessions-table": remuneration.sessions.filter((s) => s.scrutinsSolennels > 0),
            } as unknown as Record<string, BlockDataWrapper>;
        },
        blocks: [
            { type: "paragraph", colSpan: 4, dataId: "remuneration-avertissement", render: () => avertissementRemuneration() },
            { type: "card", colSpan: 1, config: card("kpi-remuneration-mensuel") },
            { type: "card", colSpan: 1, config: card("kpi-remuneration-annuel") },
            { type: "card", colSpan: 1, config: card("kpi-remuneration-moyen") },
            { type: "card", colSpan: 1, config: card("kpi-remuneration-cumul") },
            { type: "card", colSpan: 1, config: card("kpi-remuneration-fonctions") },
            { type: "card", colSpan: 1, config: card("kpi-remuneration-retenue") },
            { type: "card", colSpan: 1, config: card("kpi-remuneration-retenues-cumul") },
            { type: "card", colSpan: 1, config: card("kpi-remuneration-sessions") },
            { type: "formulas", colSpan: 4, formulas: [F_REMUNERATION_BRUT, F_REMUNERATION_RETENUE] },
            { type: "card", colSpan: 2, config: card("kpi-remuneration-composition") },
            { type: "chart", colSpan: 2, config: chart("chart-remuneration-comparaison") },
            { type: "chart", colSpan: 4, config: chart("chart-remuneration-mois") },
            {
                type: "paragraph",
                colSpan: 4,
                dataId: "remuneration-seuils",
                render: (data) => explicationRetenues(data as unknown as Parameters<typeof explicationRetenues>[0]),
            },
            {
                type: "table" as const,
                colSpan: 4,
                ...table("depute-remuneration-sessions-table"),
            } satisfies SectionBlock<DeputeRemunerationSessionDTO>,
        ],
    },
];

// ── Activité et présence ────────────────────────────────────────────────────
// Calendrier d'activité (votes, amendements jour par jour), puis la présence.
// Présence, législature du sélecteur : mêmes stats que le mode avancé
// (`acteurs.presence-*`, filtre législature), comparées à son groupe du
// moment (`groupes.presence*`) et à toute l'Assemblée (`acteurs.presence-moyenne`).
// Chaque sous-thème charge ses seules stats.

const statDepute = (uid: unknown, legislature: unknown) => ({ entityId: uid as string, filters: { legislature: legislature as number } });

const ACTIVITE_PRESENCE: PageSection[] = [
    {
        id: "activite-calendrier",
        label: "Calendrier d'activité",
        icon: CalendarDays,
        description: "Jours d'activité du député sur cette législature : votes, amendements déposés ou co-signés",
        cols: 4,
        lazy: true,
        gatewayFn: async ({ uid, legislature }: Record<string, unknown>) => ({
            "depute-activity-calendar": {
                data: await deputesGateway.getDeputeActivityCalendar(uid as string, legislature as number),
            },
        }) as unknown as Record<string, BlockDataWrapper>,
        actions: {
            onActivityClick: async ({ date, uid, legislature }) =>
                deputesGateway.getDeputeActivityCalendarDetails(uid as string, legislature as number, date),
        },
        blocks: [
            { type: "activity-calendar", colSpan: 4, config: activityCalendar("depute-activity-calendar") },
        ],
    },
    {
        id: "presence-synthese",
        label: "Synthèse",
        icon: Gauge,
        description: "En séance, en commission et aux scrutins sur cette législature, comparé à son groupe et à l'ensemble des députés",
        cols: 4,
        lazy: true,
        gatewayFn: async ({ uid, legislature }: Record<string, unknown>) => {
            const leg = legislature as number;
            const legislatureSeule = { filters: { legislature: leg } };

            const [composantes, assemblee, groupesComposantes, groupesTaux, identite] = await Promise.all([
                lireStat(statisticsGateway.fetchStat("acteurs", "presence-composantes", statDepute(uid, leg))),
                lireStat(statisticsGateway.fetchStat("acteurs", "presence-moyenne", legislatureSeule)),
                lireStat(statisticsGateway.fetchStat("groupes", "presence-composantes", legislatureSeule)),
                lireStat(statisticsGateway.fetchStat("groupes", "presence", legislatureSeule)),
                deputesGateway.getDeputeIdentity(uid as string, leg).catch(() => null),
            ]);

            const valeurs = valeursComposantes(composantes);
            const groupeCode = identite?.groupeCode ?? null;

            return {
                "presence-avertissement": { note: composantes?.note },
                "kpi-presence-taux": { data: { label: "taux de présence", value: pct(valeurs.get("Présence (tous jours attendus)")) } },
                "kpi-presence-seance": { data: { label: "présence en séance", value: pct(valeurs.get("En séance")) } },
                "kpi-presence-commission": { data: { label: "présence en commission", value: pct(valeurs.get("En commission")) } },
                "kpi-presence-scrutins": { data: { label: "participation aux scrutins (votes personnels)", value: pct(valeurs.get("Participation aux scrutins")) } },
                "chart-presence-comparaison": comparaison([
                    { nom: "Ce député", valeurs },
                    { nom: groupeCode ? `Groupe ${groupeCode}` : "Son groupe", valeurs: valeursGroupe(groupesComposantes, groupesTaux, groupeCode) },
                    { nom: "Assemblée", valeurs: valeursComposantes(assemblee) },
                ]),
            } as unknown as Record<string, BlockDataWrapper>;
        },
        blocks: [
            {
                type: "paragraph",
                colSpan: 4,
                dataId: "presence-avertissement",
                render: (data) => avertissementPresence((data as { note?: string } | undefined)?.note),
            },
            { type: "card", colSpan: 1, config: card("kpi-presence-taux") },
            { type: "card", colSpan: 1, config: card("kpi-presence-seance") },
            { type: "card", colSpan: 1, config: card("kpi-presence-commission") },
            { type: "card", colSpan: 1, config: card("kpi-presence-scrutins") },
            // Rangée de 4 KPI : un seul accordéon sur toute la largeur.
            { type: "formulas", colSpan: 4, formulas: [F_DEPUTE_TAUX, F_DEPUTE_SEANCE, F_DEPUTE_COMMISSION, F_DEPUTE_SCRUTINS] },
            { type: "chart", colSpan: 4, config: chart("chart-presence-comparaison"), formulas: [F_COMPARAISON] },
        ],
    },
    {
        id: "presence-mois",
        label: "Mois par mois",
        icon: TrendingUp,
        description: "Taux de présence et jours de présence, mois après mois, sur cette législature",
        cols: 4,
        lazy: true,
        gatewayFn: async ({ uid, legislature }: Record<string, unknown>) => {
            const [evolution, jours] = await Promise.all([
                lireStat(statisticsGateway.fetchStat("acteurs", "presence", statDepute(uid, legislature))),
                lireStat(statisticsGateway.fetchStat("acteurs", "presence-jours-mensuels", statDepute(uid, legislature))),
            ]);
            return {
                "chart-presence-evolution": { data: pointsOf(evolution) },
                "chart-presence-jours-mensuels": { data: pointsOf(jours) },
            } as unknown as Record<string, BlockDataWrapper>;
        },
        blocks: [
            { type: "chart", colSpan: 2, config: chart("chart-presence-evolution"), formulas: [F_DEPUTE_TAUX_MOIS] },
            { type: "chart", colSpan: 2, config: chart("chart-presence-jours-mensuels"), formulas: [F_DEPUTE_JOURS_MOIS] },
        ],
    },
    {
        id: "presence-sources",
        label: "Sources et années de mandat",
        icon: CalendarRange,
        description: "Ce qui atteste sa présence (vote, prise de parole, commission) et son rythme d'une année de mandat à l'autre",
        cols: 4,
        lazy: true,
        gatewayFn: async ({ uid, legislature }: Record<string, unknown>) => {
            const [sources, mandat] = await Promise.all([
                lireStat(statisticsGateway.fetchStat("acteurs", "presence-sources", statDepute(uid, legislature))),
                lireStat(statisticsGateway.fetchStat("acteurs", "presence-annee-mandat", statDepute(uid, legislature))),
            ]);
            return {
                "chart-presence-sources": {
                    data: (seriesOf(sources)[0]?.items ?? []).map((i) => ({ label: sansPrefixe(i.label), value: i.value })),
                },
                "chart-presence-annee-mandat": { data: pointsOf(mandat).map((p) => ({ label: sansPrefixe(p.label), value: p.value })) },
            } as unknown as Record<string, BlockDataWrapper>;
        },
        blocks: [
            { type: "chart", colSpan: 2, config: chart("chart-presence-sources"), formulas: [F_DEPUTE_SOURCES] },
            { type: "chart", colSpan: 2, config: chart("chart-presence-annee-mandat"), formulas: [F_DEPUTE_ANNEE_MANDAT] },
        ],
    },
];

// ── Votes et activité législative ───────────────────────────────────────────

const VOTES: PageSection[] = [
    {
        id: "votes-comportement",
        label: "Comportement au vote",
        icon: Vote,
        description: "Participation, fidélité au groupe et votes rebelles sur cette législature",
        cols: 4,
        lazy: true,
        gatewayFn: async ({ uid, legislature }: Record<string, unknown>) => {
            const stats = await deputesGateway.getDeputeVoteStats(uid as string, legislature as number);

            return {
                "kpi-vote-participation": {
                    data: {
                        label: "participation aux votes (délégations comprises)",
                        value: stats.tauxParticipation !== null ? `${stats.tauxParticipation}%` : "—",
                    },
                },
                "kpi-vote-fidelite": {
                    data: {
                        label: "fidélité au groupe",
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
                        title: "Répartition des votes",
                        maxValue: stats.totalVotes,
                        items: [
                            { label: "Pour", value: stats.totalPour, color: "#22c55e" },
                            { label: "Contre", value: stats.totalContre, color: "#ef4444" },
                            { label: "Abstention", value: stats.totalAbstentions, color: "#f59e0b" },
                            { label: "Non-votant", value: stats.totalNonVotants, color: "#94a3b8" },
                        ],
                    },
                },
                "chart-vote-positions": {
                    type: "donut",
                    data: [
                        { label: "Pour", value: stats.totalPour },
                        { label: "Contre", value: stats.totalContre },
                        { label: "Abstention", value: stats.totalAbstentions },
                        { label: "Non-votant", value: stats.totalNonVotants },
                    ],
                },
            } as unknown as Record<string, BlockDataWrapper>;
        },
        blocks: [
            { type: "card", colSpan: 1, config: card("kpi-vote-total") },
            { type: "card", colSpan: 1, config: card("kpi-vote-participation") },
            { type: "card", colSpan: 1, config: card("kpi-vote-fidelite") },
            { type: "card", colSpan: 1, config: card("kpi-vote-rebel") },
            // Rangée de 4 KPI : un seul accordéon sur toute la largeur.
            { type: "formulas", colSpan: 4, formulas: [F_DEPUTE_PARTICIPATION_VOTES] },
            { type: "card", colSpan: 2, config: card("kpi-vote-breakdown") },
            { type: "chart", colSpan: 2, config: chart("chart-vote-positions") },
        ],
    },
    {
        id: "votes-recents",
        label: "Votes récents",
        icon: ListChecks,
        description: "Ses derniers votes sur cette législature",
        cols: 4,
        lazy: true,
        gatewayFn: async ({ uid, legislature }: Record<string, unknown>) => {
            const recentVotes = await deputesGateway.getDeputeRecentVotes(uid as string, legislature as number);
            return { "depute-recent-votes-table": recentVotes } as unknown as Record<string, BlockDataWrapper>;
        },
        blocks: [
            {
                type: "table" as const,
                colSpan: 4,
                ...table("depute-recent-votes-table"),
            } satisfies SectionBlock<DeputeRecentVoteDTO>,
        ],
    },
    {
        id: "amendements",
        label: "Amendements",
        icon: FileText,
        description: "Amendements déposés et adoptés sur cette législature",
        cols: 3,
        lazy: true,
        gatewayFn: async ({ uid, legislature }: Record<string, unknown>) => {
            const amendementStats = await deputesGateway.getDeputeAmendementStats(uid as string, legislature as number);
            return {
                "kpi-amendements-deposes": {
                    data: { label: "amendements déposés", value: amendementStats.totalDepose },
                },
                "kpi-amendements-adoptes": {
                    data: { label: "amendements adoptés", value: amendementStats.totalAdopte },
                },
                "kpi-amendements-taux": {
                    data: { label: "taux d'adoption", value: `${amendementStats.tauxAdoption}%` },
                },
            } as unknown as Record<string, BlockDataWrapper>;
        },
        blocks: [
            { type: "card", colSpan: 1, config: card("kpi-amendements-deposes") },
            { type: "card", colSpan: 1, config: card("kpi-amendements-adoptes") },
            { type: "card", colSpan: 1, config: card("kpi-amendements-taux") },
        ],
    },
];

// ── Mandats ─────────────────────────────────────────────────────────────────

const MANDATS: PageSection[] = [
    {
        id: "mandats",
        label: "Historique des mandats",
        icon: BookOpen,
        description: "Tous les mandats exercés par ce député au fil de sa carrière politique",
        cols: 4,
        lazy: true,
        gatewayFn: async ({ uid }: Record<string, unknown>) => {
            const mandats = await deputesGateway.getDeputeMandats(uid as string);
            return { "depute-mandats-table": mandats } as Record<string, BlockDataWrapper>;
        },
        blocks: [
            {
                type: "table" as const,
                colSpan: 4,
                ...table("depute-mandats-table"),
            } satisfies SectionBlock<DeputeMandatDTO>,
        ],
    },
];

// ── Dossiers législatifs ────────────────────────────────────────────────────

const DOSSIERS: PageSection[] = [
    {
        id: "dossiers-legislatifs",
        label: "Dossiers législatifs",
        icon: Landmark,
        description: "Les textes de loi auxquels ce député a contribué sur cette législature : amendements déposés, adoptés ou co-signés, rôle de rapporteur ou d'auteur",
        cols: 4,
        lazy: true,
        gatewayFn: async ({ uid, legislature }: Record<string, unknown>) => {
            // Une section en échec bloquerait toute la fiche (useFetchSectionData ne gère pas
            // les rejets) : on retombe sur une liste vide plutôt que de figer la page.
            const dossiers = await deputesGateway
                .getDeputeDossierContributions(uid as string, legislature as number)
                .catch((error) => {
                    console.error("Dossiers législatifs indisponibles :", error);
                    return [];
                });
            return { "depute-dossiers-list": dossiers } as Record<string, BlockDataWrapper>;
        },
        blocks: [
            {
                type: "expandable-card-list" as const,
                colSpan: 4,
                config: {
                    ...dossierList("depute-dossiers-list"),
                    loadItems: async (r, { uid, legislature }) => {
                        const amendements = await deputesGateway.getDeputeDossierAmendements(
                            uid as string,
                            legislature as number,
                            r.dossierUid
                        );
                        return amendements.map((a) => ({
                            id: a.uid,
                            label: a.numero ? `n° ${a.numero}` : "Amendement",
                            group: a.texte.libelle,
                            context: a.division,
                            status: a.statut,
                            tone: a.isAdopte ? "success" : "neutral",
                            date: formatDateOnlyFr(a.dateDepot),
                            summary: a.exposeSommaire,
                            href: a.lienAN,
                        }));
                    },
                },
            } satisfies SectionBlock<DeputeDossierContributionDTO>,
        ],
    },
];

/**
 * Fiche député : un onglet par thème, chacun découpé en sections (ses
 * sous-thèmes, listés dans la nav latérale de l'onglet dès qu'il y en a deux).
 */
export const DEPUTE_ONGLETS: TabDefinition<PageSection>[] = [
    { id: "profil", label: "Profil", icon: UserRound, sections: PROFIL },
    { id: "activite", label: "Activité et présence", icon: CalendarDays, sections: ACTIVITE_PRESENCE },
    { id: "votes", label: "Votes et amendements", icon: Vote, sections: VOTES },
    { id: "historique", label: "Mandats", icon: History, sections: MANDATS },
    { id: "dossiers", label: "Dossiers législatifs", icon: Landmark, sections: DOSSIERS },
];

/** Toutes les sections, à plat (chargement de la fiche : on attend chacune). */
export const DEPUTE_SECTIONS: PageSection[] = DEPUTE_ONGLETS.flatMap((onglet) => onglet.sections);
