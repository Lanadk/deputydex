import { FlaskConical } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { CardConfig, ChartConfig, ParagraphItem, RegistryEntry } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { remunerationGateway } from "@/app/(ui)/gateways/remuneration/remuneration.gateway";
import { PalierRetenue } from "@/app/domains/remuneration/remuneration-rules";
import { DeputeSimulationSessionDTO, RemunerationSimulationDTO } from "@/app/domains/remuneration/dto/remuneration.dto";
import { euros } from "@/app/(ui)/_shared/statistics/remuneration/remuneration-section.helpers";
import { F_REMUNERATION_RETENUE_SIMULEE } from "@/app/(ui)/_shared/statistics/remuneration/remuneration-formules";
import { formatNombreFr } from "@/app/_shared/utils/number";
import { couleursNuage, decalage } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/remuneration-deputes/nuage.helpers";

const CARDS = {
    "kpi-simulation-cas": { displayType: "kpi-card" },
    "kpi-simulation-deux-tiers": { displayType: "kpi-card" },
    "kpi-simulation-deputes": { displayType: "kpi-card" },
    "kpi-simulation-montant": { displayType: "kpi-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    "chart-remuneration-simulation-comparaison": {
        title: "Votes solennels ou tous les scrutins : la participation de chaque député",
        subtitle: "Un point = un député sur une session terminée ; couleur = retenue s'il fallait 2/3 de tous les scrutins",
        theme: "remuneration",
        displayType: "scatter",
    },
    "chart-remuneration-simulation-sessions": {
        title: "Participation de chaque député à tous les scrutins, session par session",
        subtitle: "Un point = un député sur une session terminée ; lignes : seuils de la moitié et des 2/3",
        theme: "remuneration",
        displayType: "scatter",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");

const pourcent = (taux: number) => `${formatNombreFr(taux, { max: 1 })} %`;

/** Paliers de la retenue simulée : libellé de légende et couleur d'état (design system). */
const PALIERS_SIMULATION: { palier: PalierRetenue; label: string; color: string }[] = [
    { palier: "deux_tiers", label: "Retenue de deux tiers : moins de la moitié des scrutins", color: "var(--ui-danger)" },
    { palier: "tiers", label: "Retenue d'un tiers : moins des 2/3", color: "var(--ui-warning)" },
    { palier: "aucune", label: "Pas de retenue : 2/3 des scrutins ou plus", color: "var(--ui-success)" },
];

function libelleSimulation(p: DeputeSimulationSessionDTO): string {
    return `${p.nom}${p.groupeCode ? ` (${p.groupeCode})` : ""} · ${p.session} : ${p.participations} scrutins sur ${p.votes} (${pourcent(p.taux)}), ` +
        `${p.participationsSolennels} votes solennels sur ${p.votesSolennels} (${pourcent(p.tauxSolennels)})`;
}

/** Couleurs d'un nuage de la simulation : palier simulé ou groupe ; `position` place chaque point. */
function couleursSimulation(points: DeputeSimulationSessionDTO[], position: (p: DeputeSimulationSessionDTO) => { x: number; y: number }) {
    return couleursNuage(
        points,
        (p) => ({ id: `${p.uid}-${p.session}`, ...position(p), label: libelleSimulation(p) }),
        {
            label: "Retenue simulée",
            categories: PALIERS_SIMULATION.map(({ palier, label, color }) => ({ id: palier, label, color, garder: (p) => p.palierSimule === palier })),
        },
    );
}

/**
 * Nuage « règle réelle contre règle simulée » : abscisse = participation aux
 * votes solennels, ordonnée = participation à tous les scrutins publics ;
 * couleur = palier simulé. Un point à droite de la ligne verticale et sous les
 * lignes horizontales échappe à la retenue réelle mais pas à la simulée.
 */
export function simulationComparaisonNuage(points: DeputeSimulationSessionDTO[]) {
    const plusBas = points.reduce((min, p) => Math.min(min, p.tauxSolennels), 100);
    return {
        ...couleursSimulation(points, (p) => ({ x: p.tauxSolennels, y: p.taux })),
        referenceLines: [
            { x: 200 / 3, label: "2/3 des votes solennels : seuil réel", shortLabel: "2/3" },
            { y: 200 / 3, label: "2/3 de tous les scrutins", shortLabel: "2/3" },
            { y: 50, label: "½", shortLabel: "1/2" },
        ],
        xMin: Math.min(40, Math.floor(plusBas / 10) * 10),
        xMax: 100,
        xSuffix: "%",
        yMin: 0,
        yMax: 100,
        ySuffix: "%",
        xLabel: "Participation aux votes solennels (règle réelle)",
        yLabel: "Participation à tous les scrutins",
        markerSize: 3,
        height: 480,
    };
}

/** Le nuage « Autour du seuil des 2/3 », avec la participation à tous les scrutins publics en abscisse. */
export function simulationSessionsNuage(sessions: string[], points: DeputeSimulationSessionDTO[]) {
    const rang = new Map(sessions.map((s, i) => [s, i]));
    return {
        ...couleursSimulation(points, (p) => ({ x: p.taux, y: (rang.get(p.session) ?? 0) + decalage(p.uid) * 0.7 })),
        referenceLines: [
            { x: 50, label: "½ : retenue doublée", shortLabel: "1/2" },
            { x: 200 / 3, label: "2/3 : seuil", shortLabel: "2/3" },
        ],
        xMin: 0,
        xMax: 100,
        xSuffix: "%",
        xLabel: "Participation à tous les scrutins publics de la session",
        yTicks: sessions.map((s, i) => ({ value: i, label: s })),
        markerSize: 3,
        height: 140 + sessions.length * 120,
    };
}

/** KPI « règle réelle → simulation ». */
export function simulationKpis(s: RemunerationSimulationDTO) {
    const kpi = (label: string, value: string) => ({ data: { label, value } });
    return {
        "kpi-simulation-cas": kpi(`cas sous le seuil des 2/3, sur ${s.nbCas} : réel → simulé`, `${pourcent(s.reel.partRetenue)} → ${pourcent(s.simule.partRetenue)}`),
        "kpi-simulation-deux-tiers": kpi("dont sous la moitié (retenue de deux tiers) : réel → simulé", `${pourcent(s.reel.partRetenueDeuxTiers)} → ${pourcent(s.simule.partRetenueDeuxTiers)}`),
        "kpi-simulation-deputes": kpi("député·es avec au moins une retenue : réel → simulé", `${s.reel.nbDeputesAvecRetenue} → ${s.simule.nbDeputesAvecRetenue}`),
        "kpi-simulation-montant": kpi(`retenues sur la ${s.legislature}ᵉ législature : réel → simulé`, `${euros(s.reel.retenuesTotal)} → ${euros(s.simule.retenuesTotal)}`),
    };
}

/** Récit de la simulation : ce qui change, et l'écart de participation entre votes solennels et ensemble des scrutins. */
export function buildSimulationRecit(s: RemunerationSimulationDTO | undefined): ParagraphItem[] {
    if (!s || s.nbCas === 0) return [{ type: "text", content: "Pas encore de session terminée à comparer pour cette législature." }];
    const fois = s.reel.retenuesTotal > 0 ? Math.round(s.simule.retenuesTotal / s.reel.retenuesTotal) : null;
    return [
        {
            type: "highlight",
            content: `Si la règle des 2/3 portait sur tous les scrutins, ${pourcent(s.simule.partRetenue)} des cas tomberaient sous le seuil, ` +
                `contre ${pourcent(s.reel.partRetenue)} avec les seuls votes solennels : ${s.simule.nbDeputesAvecRetenue} député·es auraient au moins ` +
                `une retenue, et ${euros(s.simule.retenuesTotal)} seraient retenus sur la législature` +
                `${fois && fois > 1 ? `, environ ${fois} fois plus` : ""}.`,
        },
        {
            type: "text",
            content: `En moyenne, un·e député·e prend part à ${s.reel.tauxMoyen !== null ? pourcent(s.reel.tauxMoyen) : "—"} des votes solennels, ` +
                `mais à ${s.simule.tauxMoyen !== null ? pourcent(s.simule.tauxMoyen) : "—"} de l'ensemble des scrutins publics. Les votes solennels, ` +
                "décidés à l'avance par la Conférence des présidents, portent sur l'ensemble d'un texte ; les scrutins publics ordinaires " +
                "(amendements, articles, motions) se comptent par milliers. La règle de l'article 159 ne vise que les premiers.",
        },
    ];
}

export const REMUNERATION_SIMULATION_SECTION = defineSection({
    id: "remuneration-simulation",
    label: "Et si la retenue portait sur tous les scrutins ?",
    icon: FlaskConical,
    description: "Simulation : la règle de l'article 159 (retenue sous 2/3 de participation, doublée sous la moitié) appliquée à " +
        "tous les scrutins publics de l'Assemblée, ordinaires et solennels, et non plus aux seuls scrutins solennels. " +
        "Ce n'est pas la règle en vigueur.",
    cols: 4,
    lazy: true,
    fetch: async ({ legislature }: ThemeParams) => {
        const s = await remunerationGateway.getRemunerationSimulation(legislature);
        return {
            ...simulationKpis(s),
            "remuneration-simulation-recit": s,
            "chart-remuneration-simulation-comparaison": simulationComparaisonNuage(s.points),
            "chart-remuneration-simulation-sessions": simulationSessionsNuage(s.sessions, s.points),
        };
    },
    blocks: [
        { type: "card", colSpan: 1, config: card("kpi-simulation-cas") },
        { type: "card", colSpan: 1, config: card("kpi-simulation-deux-tiers") },
        { type: "card", colSpan: 1, config: card("kpi-simulation-deputes") },
        { type: "card", colSpan: 1, config: card("kpi-simulation-montant") },
        {
            type: "paragraph",
            colSpan: 4,
            dataId: "remuneration-simulation-recit",
            render: (data) => buildSimulationRecit(data),
        },
        { type: "chart", colSpan: 4, config: chart("chart-remuneration-simulation-comparaison") },
        { type: "chart", colSpan: 4, config: chart("chart-remuneration-simulation-sessions") },
        { type: "formulas", colSpan: 4, formulas: [F_REMUNERATION_RETENUE_SIMULEE] },
    ],
});
