import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { Target } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { CardConfig, ChartConfig, RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { remunerationGateway } from "@/app/(ui)/gateways/remuneration/remuneration.gateway";
import { MARGE_JUSTE_AU_DESSUS, ZoneSeuil } from "@/app/domains/remuneration/remuneration-rules";
import { AssembleeRemunerationDTO, DeputeParticipationSessionDTO } from "@/app/domains/remuneration/dto/remuneration.dto";
import { formatNombreFr } from "@/app/_shared/utils/number";
import { couleursNuage, decalage } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/remuneration-deputes/nuage.helpers";

/** Une classe de la répartition autour du seuil des 2/3 + son libellé (« ≤ −6 », « 0 (pile) »…). */
export type SeuilTableRow = AssembleeRemunerationDTO["repartitionSeuil"][number] & { libelle: string };

const CARDS = {
    "kpi-seuil-pile": { displayType: "kpi-card" },
    "kpi-seuil-limite": { displayType: "kpi-card" },
    "kpi-seuil-dessous": { displayType: "kpi-card" },
    "kpi-seuil-marge": { displayType: "kpi-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    "chart-remuneration-seuil": {
        title: TITRES_GRAPHIQUES["participation-autour-du-seuil"],
        subtitle: "Un point = un député sur une session terminée ; lignes : seuils de la moitié et des 2/3",
        theme: "remuneration",
        displayType: "scatter",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const TABLES = {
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
const ZONES_SEUIL: { zone: ZoneSeuil; label: string; color: string }[] = [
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
            { x: 50, label: "½ : retenue doublée", shortLabel: "1/2" },
            { x: 200 / 3, label: "2/3 : seuil", shortLabel: "2/3" },
        ],
        xMin: Math.min(40, Math.floor(plusBas / 10) * 10),
        xMax: 100,
        xSuffix: "%",
        xLabel: "Participation aux votes solennels de la session",
        yTicks: sessions.map((s, i) => ({ value: i, label: s })),
        markerSize: 3,
        height: 140 + sessions.length * 170,
    };
}

export const REMUNERATION_SEUIL_SECTION = defineSection({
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
        { type: "chart", colSpan: 4, config: chart("chart-remuneration-seuil"), comprendre: "participation-autour-du-seuil" },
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
});
