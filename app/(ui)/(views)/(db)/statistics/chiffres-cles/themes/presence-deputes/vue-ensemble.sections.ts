import { Gauge } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { CardConfig, ChartConfig, RegistryEntry } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { toMultiSeriesDataset } from "@/app/(ui)/_shared/statistics/data/multi-series-dataset";
import { pct, pointsOf, sansPrefixe, seriesOf } from "@/app/(ui)/_shared/statistics/presence/presence-section.helpers";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { F_PRESENCE_COMMISSION, F_PRESENCE_JOURS_MOIS, F_PRESENCE_SCRUTINS, F_PRESENCE_SCRUTINS_MOIS, F_PRESENCE_SEANCE, F_PRESENCE_TAUX, F_PRESENCE_TAUX_MOIS } from "@/app/(ui)/_shared/statistics/presence/presence-formules";

const CARDS = {
    "kpi-presence-taux": { displayType: "kpi-card" },
    "kpi-presence-seance": { displayType: "kpi-card" },
    "kpi-presence-commission": { displayType: "kpi-card" },
    "kpi-presence-jours-par-mois": { displayType: "kpi-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    "chart-presence-composantes": {
        title: "Présence, séance, commission, scrutins (en %)",
        theme: "presence",
        displayType: "bar-multi",
    },
    "chart-presence-evolution": {
        title: "Évolution mensuelle du taux de présence",
        theme: "presence",
        displayType: "line",
    },
    "chart-presence-scrutins-evolution": {
        title: "Évolution mensuelle de la participation aux scrutins",
        subtitle: "Votes en personne, en %",
        theme: "presence",
        displayType: "line",
    },
    "chart-presence-jours-mensuels": {
        title: "Jours de présence d'un·e député·e, en moyenne, par mois",
        subtitle: "Toutes sources : vote, prise de parole, commission",
        theme: "presence",
        displayType: "bar",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");

const METHODE =
    "Un jour est « attendu » quand une séance publique avec au moins un scrutin public (hors motions de censure, " +
    "où seuls les « pour » sont enregistrés) s'est tenue pendant le " +
    "mandat, ou quand le député est convoqué à une réunion d'un organe (commission…) dont il est membre. Il est " +
    "« présent » s'il a voté personnellement (hors délégation), pris la parole en séance ou été noté présent en " +
    "commission. C'est une borne basse : un député assis dans l'hémicycle qui ne vote ni ne parle n'est pas vu.";

export const PRESENCE_VUE_ENSEMBLE_SECTION = defineSection({
    id: "presence-vue-ensemble",
    label: "La présence à l'Assemblée",
    icon: Gauge,
    description: METHODE,
    cols: 4,
    lazy: false,
    fetch: async ({ legislature: leg }: ThemeParams) => {
        const filters = { filters: { legislature: leg } };
        const [composantes, evolution, jours, scrutins] = await Promise.all([
            statisticsGateway.fetchStat("acteurs", "presence-moyenne", filters),
            statisticsGateway.fetchStat("acteurs", "presence-moyenne-evolution", filters),
            statisticsGateway.fetchStat("acteurs", "presence-moyenne-jours-mensuels", filters),
            statisticsGateway.fetchStat("acteurs", "presence-moyenne-scrutins-evolution", filters),
        ]);

        const series = seriesOf(composantes).map((s) => ({ ...s, items: s.items.map((i) => ({ ...i, label: sansPrefixe(i.label) })) }));
        const valeur = (prefixe: string) => series[0]?.items.find((i) => i.label.startsWith(prefixe))?.value;
        const joursPoints = pointsOf(jours);
        const moyenneJours = joursPoints.length > 0
            ? Math.round((joursPoints.reduce((s, p) => s + p.value, 0) / joursPoints.length) * 10) / 10
            : null;

        return {
            "kpi-presence-taux": { data: { label: `taux de présence — ${leg}ᵉ législature`, value: pct(valeur("Présence")) } },
            "kpi-presence-seance": { data: { label: "présence en séance (jours avec scrutin)", value: pct(valeur("En séance")) } },
            "kpi-presence-commission": { data: { label: "présence en commission (membres convoqués)", value: pct(valeur("En commission")) } },
            "kpi-presence-jours-par-mois": { data: { label: "jours de présence par mois, en moyenne", value: moyenneJours ?? "—" } },
            "chart-presence-composantes": toMultiSeriesDataset(series),
            "chart-presence-evolution": { data: pointsOf(evolution) },
            "chart-presence-jours-mensuels": { data: joursPoints },
            "chart-presence-scrutins-evolution": { data: pointsOf(scrutins) },
        };
    },
    blocks: [
        { type: "card", colSpan: 1, config: card("kpi-presence-taux") },
        { type: "card", colSpan: 1, config: card("kpi-presence-seance") },
        { type: "card", colSpan: 1, config: card("kpi-presence-commission") },
        { type: "card", colSpan: 1, config: card("kpi-presence-jours-par-mois") },
        // Une seule rangée de 4 KPI : un accordéon sur toute la largeur, pas un sous chaque KPI.
        { type: "formulas", colSpan: 4, formulas: [F_PRESENCE_TAUX, F_PRESENCE_SEANCE, F_PRESENCE_COMMISSION, F_PRESENCE_JOURS_MOIS] },
        { type: "chart", colSpan: 4, config: chart("chart-presence-composantes"), formulas: [F_PRESENCE_TAUX, F_PRESENCE_SEANCE, F_PRESENCE_COMMISSION, F_PRESENCE_SCRUTINS] },
        { type: "chart", colSpan: 4, config: chart("chart-presence-evolution"), formulas: [F_PRESENCE_TAUX_MOIS] },
        { type: "chart", colSpan: 4, config: chart("chart-presence-scrutins-evolution"), formulas: [F_PRESENCE_SCRUTINS_MOIS] },
        { type: "chart", colSpan: 4, config: chart("chart-presence-jours-mensuels"), formulas: [F_PRESENCE_JOURS_MOIS] },
    ],
});
