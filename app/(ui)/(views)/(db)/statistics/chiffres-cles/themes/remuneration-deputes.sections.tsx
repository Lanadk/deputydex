import { FlaskConical, Landmark, ListOrdered, Target, UsersRound, Wallet } from "lucide-react";
import { formatNombreFr } from "@/app/_shared/utils/number";
import { defineSection } from "@/app/(ui)/section-engine";
import type { PageSection, ParagraphItem } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { remunerationGateway } from "@/app/(ui)/gateways/remuneration/remuneration.gateway";
import { MARGE_JUSTE_AU_DESSUS, PalierRetenue, ZoneSeuil } from "@/app/domains/remuneration/remuneration-rules";
import {
    AssembleeRemunerationDTO,
    AssembleeRemunerationSessionDTO,
    DeputeParticipationSessionDTO,
    DeputeRemunerationLigneDTO,
    DeputeSimulationSessionDTO,
    GroupeRemunerationDTO,
    RemunerationSimulationDTO,
} from "@/app/domains/remuneration/dto/remuneration.dto";
import {
    avertissementRemuneration,
    euros,
    explicationRetenues,
    sessionExemple,
} from "@/app/(ui)/_shared/statistics/remuneration/remuneration-section.helpers";
import { F_REMUNERATION_BRUT, F_REMUNERATION_RETENUE, F_REMUNERATION_RETENUE_SIMULEE } from "@/app/(ui)/_shared/statistics/remuneration/remuneration-formules";
import { compareGroupesGaucheDroite } from "@/app/domains/groupes/constants/groupe-ordre-hemicycle.constants";
import { getCanonicalGroupChartColor } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";

import { maxBy } from "@/app/_shared/utils/max-by";
import { makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, CardConfig, ChartConfig, TableConfig } from "@/app/(ui)/section-engine";
import Link from "next/link";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";
import { pct } from "@/app/(ui)/_shared/statistics/presence/presence-section.helpers";

/** Tables de la rémunération estimée : DTO (déjà triés par le use-case) + rang. */
export type GroupeRemunerationTableRow = GroupeRemunerationDTO & { rank: number };
export type DeputeRemunerationTableRow = DeputeRemunerationLigneDTO & { rank: number };
/** Une classe de la répartition autour du seuil des 2/3 + son libellé (« ≤ −6 », « 0 (pile) »…). */
export type SeuilTableRow = AssembleeRemunerationDTO["repartitionSeuil"][number] & { libelle: string };

const CARDS = {
    "kpi-remuneration-moyenne": { displayType: "kpi-card" },
    "kpi-remuneration-mediane": { displayType: "kpi-card" },
    "kpi-remuneration-max": { displayType: "kpi-card" },
    "kpi-remuneration-min": { displayType: "kpi-card" },
    "kpi-remuneration-fonctions": { displayType: "kpi-card" },
    "kpi-remuneration-avec-retenue": { displayType: "kpi-card" },
    "kpi-remuneration-retenue-moyenne": { displayType: "kpi-card" },
    "kpi-remuneration-total": { displayType: "kpi-card" },
    "kpi-seuil-pile": { displayType: "kpi-card" },
    "kpi-seuil-limite": { displayType: "kpi-card" },
    "kpi-seuil-dessous": { displayType: "kpi-card" },
    "kpi-seuil-marge": { displayType: "kpi-card" },
    "kpi-simulation-cas": { displayType: "kpi-card" },
    "kpi-simulation-deux-tiers": { displayType: "kpi-card" },
    "kpi-simulation-deputes": { displayType: "kpi-card" },
    "kpi-simulation-montant": { displayType: "kpi-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    "chart-remuneration-groupes": {
        title: "Brut mensuel moyen d'un·e député·e, par groupe (en €)",
        subtitle: "Du groupe le mieux payé au moins bien payé",
        theme: "remuneration",
        displayType: "bar",
        variant: "parliament-group",
    },
    "chart-remuneration-sessions": {
        title: "Député·es avec une retenue, par session",
        subtitle: "Participation aux votes solennels sous les 2/3 (un tiers) ou sous la moitié (deux tiers)",
        theme: "remuneration",
        displayType: "bar-multi",
    },
    "chart-remuneration-seuil": {
        title: "Participation de chaque député aux votes solennels, session par session",
        subtitle: "Un point = un député sur une session terminée ; lignes : seuils de la moitié et des 2/3",
        theme: "remuneration",
        displayType: "scatter",
    },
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

const TABLES = {
    "table-remuneration-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeRemunerationTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeRemunerationTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "brut", header: "Brut mensuel moyen", align: "center", cell: (r: GroupeRemunerationTableRow) => euros(r.brutMensuelMoyen) },
            { id: "fonctions", header: "dont fonctions", align: "center", cell: (r: GroupeRemunerationTableRow) => euros(r.indemnitesSpecialesMensuellesMoyennes) },
            { id: "retenue", header: "Retenue moyenne / mois", align: "center", cell: (r: GroupeRemunerationTableRow) => euros(r.retenueMensuelleMoyenne, { centimes: true }) },
            { id: "avec-retenue", header: "Député·es avec retenue", align: "center", cell: (r: GroupeRemunerationTableRow) => `${r.nbDeputesAvecRetenue} sur ${r.nbDeputes}` },
        ],
        getRowKey: (r: GroupeRemunerationTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeRemunerationTableRow>>,
    "table-remuneration-deputes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: DeputeRemunerationTableRow) => r.rank, width: 48 },
            {
                id: "depute",
                header: "Député·e",
                align: "left",
                cell: (r: DeputeRemunerationTableRow) => <Link href={`/deputes/${r.uid}`} className="summary-list-card__link">{r.nom}</Link>,
            },
            { id: "groupe", header: "Groupe", align: "center", cell: (r: DeputeRemunerationTableRow) => r.groupeCode ?? "—" },
            { id: "brut", header: "Brut mensuel moyen", align: "center", cell: (r: DeputeRemunerationTableRow) => euros(r.brutMensuelMoyen) },
            { id: "fonction", header: "Fonction rémunérée", align: "left", cell: (r: DeputeRemunerationTableRow) => (r.fonctions.length > 0 ? r.fonctions.join(", ") : "—") },
            { id: "retenues", header: "Retenues cumulées", align: "center", cell: (r: DeputeRemunerationTableRow) => (r.retenuesTotal > 0 ? `− ${euros(r.retenuesTotal)}` : "—") },
        ],
        getRowKey: (r: DeputeRemunerationTableRow) => r.uid,
        pagination: { pageSize: 20 },
        filter: {
            sortOptions: [
                { id: "plus-payes", label: "Mieux payé·es d'abord", field: "brutMensuelMoyen", direction: "desc" },
                { id: "moins-payes", label: "Moins bien payé·es d'abord", field: "brutMensuelMoyen", direction: "asc" },
                { id: "retenues", label: "Plus de retenues d'abord", field: "retenuesTotal", direction: "desc" },
            ],
            filterFields: [{ field: "groupeCode", label: "Groupe", type: "select" }],
            selectOptionsFromRows: {
                groupeCode: (rows) => Array.from(new Set(rows.map((r) => r.groupeCode).filter((c): c is string => !!c)))
                    .sort((a, b) => a.localeCompare(b, "fr"))
                    .map((c) => ({ value: c, label: c })),
            },
            applyMode: "auto",
        },
    } satisfies RegistryEntry<TableConfig<DeputeRemunerationTableRow>>,
    "table-remuneration-sessions": {
        columns: [
            { id: "session", header: "Session", align: "left", cell: (r: AssembleeRemunerationSessionDTO) => (r.enCours ? `${r.session} (en cours)` : r.session) },
            { id: "scrutins", header: "Votes solennels", align: "center", cell: (r: AssembleeRemunerationSessionDTO) => r.scrutinsSolennels },
            { id: "taux", header: "Participation moyenne", align: "center", cell: (r: AssembleeRemunerationSessionDTO) => pct(r.tauxParticipationMoyen) },
            { id: "tiers", header: "Retenue d'un tiers", align: "center", cell: (r: AssembleeRemunerationSessionDTO) => r.nbDeputesRetenueTiers },
            { id: "deux-tiers", header: "Retenue de deux tiers", align: "center", cell: (r: AssembleeRemunerationSessionDTO) => r.nbDeputesRetenueDeuxTiers },
            { id: "montant", header: "Montant retenu", align: "center", cell: (r: AssembleeRemunerationSessionDTO) => euros(r.retenuesTotal) },
        ],
        getRowKey: (r: AssembleeRemunerationSessionDTO) => r.session,
    } satisfies RegistryEntry<TableConfig<AssembleeRemunerationSessionDTO>>,
    "table-remuneration-seuil": {
        columns: [
            { id: "ecart", header: "Écart au seuil (votes)", align: "center", cell: (r: SeuilTableRow) => r.libelle },
            { id: "retenue", header: "Retenue", align: "center", cell: (r: SeuilTableRow) => (r.ecart < 0 ? "oui" : "non") },
            { id: "cas", header: "Député × session", align: "center", cell: (r: SeuilTableRow) => r.nbCas },
            { id: "part", header: "Part", align: "center", cell: (r: SeuilTableRow) => `${formatNombreFr(r.part, { max: 1 })} %` },
        ],
        getRowKey: (r: SeuilTableRow) => String(r.ecart),
    } satisfies RegistryEntry<TableConfig<SeuilTableRow>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");
const table = makeRegistryHelper(TABLES, "TableConfig");
type AssembleeRecitData = { legislature: number; assemblee: AssembleeRemunerationDTO };
type GroupesRecitData = { legislature: number; groupes: GroupeRemunerationDTO[] };

/** Récit de l'Assemblée : le montant de référence, l'écart des extrêmes, le poids des retenues. */
export function buildAssembleeRecit(dto: AssembleeRecitData | undefined): ParagraphItem[] {
    if (!dto) return [{ type: "text", content: "Données indisponibles pour l'instant." }];
    const a = dto.assemblee;
    return [
        { type: "text", content: `Estimation pour la ${dto.legislature}ᵉ législature, sur ${a.nbDeputes} député·es ayant siégé.` },
        {
            type: "highlight",
            content: `Un·e député·e touche en moyenne ${euros(a.brutMensuelMoyen)} brut par mois ; la moitié touche moins de ${euros(a.brutMensuelMedian)}, l'indemnité parlementaire sans fonction ni retenue.`,
        },
        {
            type: "text",
            content: `${a.nbDeputesAvecFonction} député·es ont touché une indemnité de fonction en plus (Bureau, présidences de commission…), jusqu'à ${euros(a.brutMensuelMax)} par mois en moyenne. ` +
                `${a.nbDeputesAvecRetenue} ont eu au moins une session avec une retenue pour absence aux votes solennels, ${euros(a.retenuesTotal)} au total.`,
        },
    ];
}

/** Récit des groupes : le mieux et le moins bien payé, et pourquoi (fonctions, retenues). */
export function buildGroupesRecit(dto: GroupesRecitData | undefined): ParagraphItem[] {
    const premier = dto?.groupes[0];
    const dernier = dto?.groupes[dto.groupes.length - 1];
    const plusRetenu = maxBy(dto?.groupes ?? [], (g) => g.retenueMensuelleMoyenne);
    if (!dto || !premier || !dernier || !plusRetenu) return [{ type: "text", content: "Données indisponibles pour l'instant." }];
    return [
        {
            type: "highlight",
            content: `${premier.groupeLabel} est le groupe dont les député·es touchent le plus : ${euros(premier.brutMensuelMoyen)} brut par mois en moyenne, dont ${euros(premier.indemnitesSpecialesMensuellesMoyennes)} d'indemnités de fonction.`,
        },
        ...(dernier !== premier
            ? [{
                type: "text" as const,
                content: `À l'autre bout, ${dernier.groupeLabel} : ${euros(dernier.brutMensuelMoyen)} par mois en moyenne. L'écart vient surtout des fonctions rémunérées, réparties entre groupes à la proportionnelle et selon les accords politiques.`,
            }]
            : []),
        {
            type: "text",
            content: `Les retenues pèsent le plus chez ${plusRetenu.groupeLabel} : ${euros(plusRetenu.retenueMensuelleMoyenne)} par mois et par député·e en moyenne (${plusRetenu.nbDeputesAvecRetenue} député·es concerné·es).`,
        },
    ];
}

/** Barres empilées : députés à retenue d'un tiers et de deux tiers, session par session. */
export function sessionsChart(sessions: AssembleeRemunerationSessionDTO[]) {
    return {
        data: sessions.map((s) => ({
            label: s.enCours ? `${s.session} (en cours)` : s.session,
            tiers: s.nbDeputesRetenueTiers,
            deuxTiers: s.nbDeputesRetenueDeuxTiers,
        })),
        series: [
            { dataKey: "tiers", label: "Retenue d'un tiers", stack: "retenues" },
            { dataKey: "deuxTiers", label: "Retenue de deux tiers", stack: "retenues" },
        ],
    };
}

/** Libellé d'un écart au seuil des 2/3, en votes (-6 / +6 = classes ouvertes). */
export function libelleEcart(ecart: number): string {
    if (ecart <= -6) return "≤ −6";
    if (ecart >= 6) return "≥ +6";
    if (ecart === 0) return "0 (pile)";
    return ecart > 0 ? `+${ecart}` : `−${-ecart}`;
}

type RepartitionSeuil = AssembleeRemunerationDTO["repartitionSeuil"];

/** Part (%) et nombre de cas des classes qui vérifient `garder`. */
function cumul(repartition: RepartitionSeuil, garder: (ecart: number) => boolean) {
    const lignes = repartition.filter((r) => garder(r.ecart));
    return {
        nbCas: lignes.reduce((s, r) => s + r.nbCas, 0),
        part: Math.round(lignes.reduce((s, r) => s + r.part, 0) * 10) / 10,
    };
}

/** Zones autour du seuil : libellé de légende et couleur d'état (design system). */
export const ZONES_SEUIL: { zone: ZoneSeuil; label: string; color: string }[] = [
    { zone: "retenue", label: "Sous le seuil : retenue", color: "var(--ui-danger)" },
    { zone: "juste", label: `Juste au-dessus : 0 à ${MARGE_JUSTE_AU_DESSUS} votes de marge`, color: "var(--ui-warning)" },
    { zone: "confortable", label: `Marge confortable : ${MARGE_JUSTE_AU_DESSUS + 1} votes ou plus`, color: "var(--ui-success)" },
];

/** KPI (mêmes zones que le nuage de points) et table de la répartition autour du seuil. */
export function seuilBlocs(repartition: RepartitionSeuil) {
    const pourcentage = (part: number) => `${formatNombreFr(part, { max: 1 })} %`;
    const kpi = (label: string, c: { nbCas: number; part: number }) => ({ data: { label: `${label} · ${c.nbCas} cas`, value: pourcentage(c.part) } });
    const total = repartition.reduce((s, r) => s + r.nbCas, 0);
    return {
        "kpi-seuil-dessous": kpi("sous le seuil des 2/3 : retenue", cumul(repartition, (e) => e < 0)),
        "kpi-seuil-limite": kpi(`juste au-dessus : 0 à ${MARGE_JUSTE_AU_DESSUS} votes de marge`, cumul(repartition, (e) => e >= 0 && e <= MARGE_JUSTE_AU_DESSUS)),
        "kpi-seuil-pile": kpi("dont pile au seuil", cumul(repartition, (e) => e === 0)),
        "kpi-seuil-marge": kpi(`marge confortable : ${MARGE_JUSTE_AU_DESSUS + 1} votes ou plus`, cumul(repartition, (e) => e > MARGE_JUSTE_AU_DESSUS)),
        "table-remuneration-seuil": repartition.map((r) => ({ ...r, libelle: libelleEcart(r.ecart) })),
        total,
    };
}

/** Décalage vertical stable d'un point dans sa rangée (même député, même place à chaque affichage). */
function decalage(cle: string): number {
    let h = 0;
    for (const c of cle) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return (h % 1000) / 1000 - 0.5;
}

type PointNuage = { id: string; x: number; y: number; label: string };
type CategorieNuage<P> = { id: string; label: string; color: string; garder: (p: P) => boolean };

const SANS_GROUPE = "Sans groupe";

/**
 * Les deux jeux de couleurs d'un nuage de députés, au choix du lecteur : par
 * catégorie de la règle (`regle`, affiché d'abord) ou par groupe politique,
 * de la gauche vers la droite de l'hémicycle.
 */
function couleursNuage<P extends { groupeCode: string | null }>(
    points: P[],
    point: (p: P) => PointNuage,
    regle: { label: string; categories: CategorieNuage<P>[] },
) {
    const parRegle = regle.categories.map(({ id, label, color, garder }) => ({ id, label, color, data: points.filter(garder).map(point) }));
    const groupe = (p: P) => p.groupeCode ?? SANS_GROUPE;
    const parGroupe = Array.from(new Set(points.map(groupe)))
        .sort(compareGroupesGaucheDroite)
        .map((code) => ({
            id: `groupe-${code}`,
            label: code,
            color: getCanonicalGroupChartColor(code === SANS_GROUPE ? null : code),
            data: points.filter((p) => groupe(p) === code).map(point),
        }));
    return {
        series: parRegle,
        colorings: [
            { id: "regle", label: regle.label, series: parRegle },
            { id: "groupe", label: "Groupe politique", series: parGroupe },
        ],
    };
}

/**
 * Nuage de points : un point par député et par session terminée ; abscisse =
 * sa participation aux votes solennels, une rangée par session (décalage
 * vertical pour séparer les points), couleur = zone par rapport au seuil ;
 * seuils 50 % et 2/3 en lignes verticales.
 */
export function participationsNuage(sessions: string[], points: DeputeParticipationSessionDTO[]) {
    const rang = new Map(sessions.map((s, i) => [s, i]));
    const plusBas = points.reduce((min, p) => Math.min(min, p.taux), 100);
    return {
        ...couleursNuage(
            points,
            (p) => ({
                id: `${p.uid}-${p.session}`,
                x: p.taux,
                y: (rang.get(p.session) ?? 0) + decalage(p.uid) * 0.7,
                label: `${p.nom}${p.groupeCode ? ` (${p.groupeCode})` : ""} · ${p.session} : ${p.participations} votes sur ${p.votes} (${formatNombreFr(p.taux, { max: 1 })} %)`,
            }),
            { label: "Seuil des 2/3", categories: ZONES_SEUIL.map(({ zone, label, color }) => ({ id: zone, label, color, garder: (p) => p.zone === zone })) },
        ),
        referenceLines: [
            { x: 50, label: "½ : retenue doublée" },
            { x: 200 / 3, label: "2/3 : seuil" },
        ],
        xMin: Math.min(40, Math.floor(plusBas / 10) * 10),
        xMax: 100,
        xSuffix: "%",
        xLabel: "Participation aux votes solennels de la session",
        yTicks: sessions.map((s, i) => ({ value: i, label: s })),
        markerSize: 3,
        height: 140 + sessions.length * 120,
    };
}

const pourcent = (taux: number) => `${formatNombreFr(taux, { max: 1 })} %`;

/** Paliers de la retenue simulée : libellé de légende et couleur d'état (design system). */
export const PALIERS_SIMULATION: { palier: PalierRetenue; label: string; color: string }[] = [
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
            { x: 200 / 3, label: "2/3 des votes solennels : seuil réel" },
            { y: 200 / 3, label: "2/3 de tous les scrutins" },
            { y: 50, label: "½" },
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
            { x: 50, label: "½ : retenue doublée" },
            { x: 200 / 3, label: "2/3 : seuil" },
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

/**
 * « La rémunération des député·es » — brut estimé (indemnité parlementaire,
 * fonctions rémunérées, retenues de l'art. 159), pour l'Assemblée, par groupe,
 * par député et session par session. Source : vues agg_*_remuneration de
 * deputydex-data, via les routes /api/…/remuneration.
 */
export const REMUNERATION_DEPUTES_SECTIONS: PageSection[] = [
    defineSection({
        id: "remuneration-assemblee",
        label: "Combien gagne un·e député·e",
        icon: Wallet,
        description: "L'indemnité parlementaire, les fonctions qui la complètent et les retenues pour absence aux votes solennels, sur la législature",
        cols: 4,
        lazy: false,
        fetch: async ({ legislature: leg }: ThemeParams) => {
            const a = await remunerationGateway.getAssembleeRemuneration(leg);
            const kpi = (label: string, value: string | number) => ({ data: { label, value } });
            return {
                "remuneration-avertissement": {},
                "remuneration-assemblee-recit": { legislature: leg, assemblee: a } satisfies AssembleeRecitData,
                "kpi-remuneration-moyenne": kpi("brut mensuel moyen d'un·e député·e", euros(a.brutMensuelMoyen)),
                "kpi-remuneration-mediane": kpi("brut mensuel médian", euros(a.brutMensuelMedian)),
                "kpi-remuneration-max": kpi("brut mensuel moyen le plus élevé", euros(a.brutMensuelMax)),
                "kpi-remuneration-min": kpi("brut mensuel moyen le plus bas", euros(a.brutMensuelMin)),
                "kpi-remuneration-fonctions": kpi("député·es avec une fonction rémunérée", a.nbDeputesAvecFonction),
                "kpi-remuneration-avec-retenue": kpi("député·es avec au moins une retenue", a.nbDeputesAvecRetenue),
                "kpi-remuneration-retenue-moyenne": kpi("retenue moyenne, par député·e et par mois", euros(a.retenueMensuelleMoyenne, { centimes: true })),
                "kpi-remuneration-total": kpi(`brut total versé sur la ${leg}ᵉ législature`, euros(a.brutTotal)),
            };
        },
        blocks: [
            { type: "paragraph", colSpan: 4, dataId: "remuneration-avertissement", render: () => avertissementRemuneration() },
            { type: "card", colSpan: 1, config: card("kpi-remuneration-moyenne") },
            { type: "card", colSpan: 1, config: card("kpi-remuneration-mediane") },
            { type: "card", colSpan: 1, config: card("kpi-remuneration-max") },
            { type: "card", colSpan: 1, config: card("kpi-remuneration-min") },
            { type: "card", colSpan: 1, config: card("kpi-remuneration-fonctions") },
            { type: "card", colSpan: 1, config: card("kpi-remuneration-avec-retenue") },
            { type: "card", colSpan: 1, config: card("kpi-remuneration-retenue-moyenne") },
            { type: "card", colSpan: 1, config: card("kpi-remuneration-total") },
            { type: "formulas", colSpan: 4, formulas: [F_REMUNERATION_BRUT, F_REMUNERATION_RETENUE] },
            {
                type: "paragraph",
                colSpan: 4,
                dataId: "remuneration-assemblee-recit",
                render: (data) => buildAssembleeRecit(data),
            },
        ],
    }),
    defineSection({
        id: "remuneration-groupes",
        label: "Quel groupe touche le plus",
        icon: UsersRound,
        description: "Brut mensuel moyen d'un·e député·e de chaque groupe : chaque jour compte pour le groupe du député ce jour-là. Les non-inscrits ne forment pas un groupe et ne sont pas classés.",
        cols: 4,
        lazy: false,
        fetch: async ({ legislature: leg }: ThemeParams) => {
            const groupes = await remunerationGateway.getGroupesRemuneration(leg);
            return {
                "remuneration-groupes-recit": { legislature: leg, groupes } satisfies GroupesRecitData,
                "chart-remuneration-groupes": { data: groupes.map((g) => ({ label: g.groupeCode, value: g.brutMensuelMoyen })) },
                "table-remuneration-groupes": groupes.map((g, i) => ({ ...g, rank: i + 1 })),
            };
        },
        blocks: [
            {
                type: "paragraph",
                colSpan: 4,
                dataId: "remuneration-groupes-recit",
                render: (data) => buildGroupesRecit(data),
            },
            { type: "chart", colSpan: 4, config: chart("chart-remuneration-groupes") },
            {
                type: "table",
                colSpan: 4,
                ...table("table-remuneration-groupes"),
                title: "Rémunération estimée par groupe",
                export: {
                    filenameBase: "remuneration-groupes",
                    csvColumns: [
                        { header: "N°", value: (r) => r.rank },
                        { header: "Groupe", value: (r) => r.groupeLabel },
                        { header: "Brut mensuel moyen (€)", value: (r) => r.brutMensuelMoyen },
                        { header: "Indemnités de fonction mensuelles moyennes (€)", value: (r) => r.indemnitesSpecialesMensuellesMoyennes },
                        { header: "Retenue mensuelle moyenne (€)", value: (r) => r.retenueMensuelleMoyenne },
                        { header: "Députés avec retenue", value: (r) => r.nbDeputesAvecRetenue },
                        { header: "Députés passés par le groupe", value: (r) => r.nbDeputes },
                    ],
                },
            },
        ],
    }),
    defineSection({
        id: "remuneration-classement",
        label: "Les mieux et les moins bien payé·es",
        icon: ListOrdered,
        description: "Chaque député·e, du brut mensuel moyen le plus élevé au plus bas, avec sa fonction rémunérée et ses retenues sur la législature",
        cols: 4,
        lazy: false,
        fetch: async ({ legislature }: ThemeParams) => {
            const deputes = await remunerationGateway.getDeputesRemuneration(legislature);
            return { "table-remuneration-deputes": deputes.map((d, i) => ({ ...d, rank: i + 1 })) };
        },
        blocks: [
            {
                type: "table",
                colSpan: 4,
                ...table("table-remuneration-deputes"),
                title: "Rémunération estimée de chaque député·e",
                subtitle: "Cliquer sur un·e député·e pour voir le détail sur sa fiche",
                export: {
                    filenameBase: "remuneration-deputes",
                    csvColumns: [
                        { header: "N°", value: (r) => r.rank },
                        { header: "Député", value: (r) => r.nom },
                        { header: "Groupe", value: (r) => r.groupeCode ?? "" },
                        { header: "Brut mensuel moyen (€)", value: (r) => r.brutMensuelMoyen },
                        { header: "Brut mensuel actuel (€)", value: (r) => r.brutMensuel },
                        { header: "Fonctions", value: (r) => r.fonctions.join(", ") },
                        { header: "Retenues cumulées (€)", value: (r) => r.retenuesTotal },
                    ],
                },
            },
        ],
    }),
    defineSection({
        id: "remuneration-retenues",
        label: "Les retenues, session par session",
        icon: Landmark,
        description: "Combien de député·es ont pris part à moins des 2/3 (retenue d'un tiers de l'indemnité de fonction) ou de la moitié (deux tiers) des votes solennels de chaque session",
        cols: 4,
        lazy: false,
        fetch: async ({ legislature }: ThemeParams) => {
            const a = await remunerationGateway.getAssembleeRemuneration(legislature);
            return {
                "remuneration-seuils": { exemple: sessionExemple(a.sessions, (s) => s.scrutinsSolennels) },
                "chart-remuneration-sessions": sessionsChart(a.sessions),
                "table-remuneration-sessions": a.sessions,
            };
        },
        blocks: [
            {
                type: "paragraph",
                colSpan: 4,
                dataId: "remuneration-seuils",
                render: (data) => explicationRetenues(data),
            },
            { type: "chart", colSpan: 4, config: chart("chart-remuneration-sessions") },
            {
                type: "table",
                colSpan: 4,
                ...table("table-remuneration-sessions"),
                title: "Retenues par session",
                subtitle: "La session en cours est provisoire : son palier dépend des votes solennels à venir",
            },
        ],
    }),
    defineSection({
        id: "remuneration-seuil",
        label: "Autour du seuil des 2/3",
        icon: Target,
        description: "Pour chaque député et chaque session terminée : de combien de votes solennels il est au-dessus ou en dessous du " +
            "nombre qui évite la retenue (2/3 des votes de la session, arrondi au-dessus). 0 = pile au seuil, sans retenue ; " +
            "en dessous de 0, retenue. Sessions d'au moins 10 votes solennels pour le député : en dessous, un vote pèse trop lourd.",
        cols: 4,
        lazy: false,
        fetch: async ({ legislature: leg }: ThemeParams) => {
            const [a, participations] = await Promise.all([
                remunerationGateway.getAssembleeRemuneration(leg),
                remunerationGateway.getParticipationsSessions(leg),
            ]);
            const { total, ...blocs } = seuilBlocs(a.repartitionSeuil);
            return {
                ...blocs,
                "remuneration-seuil-note": { total },
                "chart-remuneration-seuil": participationsNuage(participations.sessions, participations.points),
            };
        },
        blocks: [
            { type: "card", colSpan: 1, config: card("kpi-seuil-dessous") },
            { type: "card", colSpan: 1, config: card("kpi-seuil-limite") },
            { type: "card", colSpan: 1, config: card("kpi-seuil-pile") },
            { type: "card", colSpan: 1, config: card("kpi-seuil-marge") },
            {
                type: "paragraph",
                colSpan: 4,
                dataId: "remuneration-seuil-note",
                render: (data) => [{
                    type: "text",
                    content: `Chaque point est un député sur une session (${(data)?.total ?? 0} au total) : ` +
                        "plus il est à droite, plus il a pris part aux votes solennels. À gauche de la ligne des 2/3, une retenue s'applique, " +
                        "doublée à gauche de la ligne de la moitié. Survolez un point pour voir le député et ses votes.",
                }],
            },
            { type: "chart", colSpan: 4, config: chart("chart-remuneration-seuil") },
            {
                type: "table",
                colSpan: 4,
                ...table("table-remuneration-seuil"),
                title: "Répartition autour du seuil des 2/3",
                export: {
                    filenameBase: "remuneration-seuil-2-tiers",
                    csvColumns: [
                        { header: "Écart au seuil (votes)", value: (r) => r.libelle },
                        { header: "Cas (député × session)", value: (r) => r.nbCas },
                        { header: "Part (%)", value: (r) => r.part },
                    ],
                },
            },
        ],
    }),
    defineSection({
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
    }),
];
