import { CalendarDays } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ChartConfig, RegistryEntry } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { toMultiSeriesDataset } from "@/app/(ui)/_shared/statistics/data/multi-series-dataset";
import { pointsOf, sansPrefixe, seriesOf } from "@/app/(ui)/_shared/statistics/presence/presence-section.helpers";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { F_PRESENCE_DEPUTES_PRESENTS, F_PRESENCE_JOUR_SEANCE, F_PRESENCE_JOUR_SEMAINE, F_PRESENCE_JOUR_TOUS_LIEUX } from "@/app/(ui)/_shared/statistics/presence/presence-formules";

const CHARTS = {
    "chart-presence-jour-semaine": {
        title: "Taux de présence selon le jour de la semaine (en %)",
        theme: "presence",
        displayType: "bar-multi",
    },
    "chart-presence-journaliere": {
        title: "Taux de présence, jour par jour (en %)",
        subtitle: "Jours de séance avec au moins un scrutin public",
        theme: "presence",
        displayType: "line-multi",
    },
    "chart-presence-deputes-presents": {
        title: "Nombre de député·es présent·es, jour par jour",
        subtitle: "Vote, prise de parole ou commission — sur 577 sièges",
        theme: "presence",
        displayType: "line",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const chart = makeRegistryHelper(CHARTS, "ChartConfig");

export const PRESENCE_RYTHME_SECTION = defineSection({
    id: "presence-rythme",
    label: "Le rythme de la semaine parlementaire",
    icon: CalendarDays,
    description:
        "Mardi et mercredi concentrent les votes solennels et les questions au Gouvernement : la présence y " +
        "est la plus forte. Le lundi et le vendredi, beaucoup de député·es sont en circonscription. Jour par " +
        "jour, les jours de séance avec au moins un scrutin public : part des député·es en mandat présent·es en séance, " +
        "part des député·es attendu·es présent·es en séance ou en commission, et nombre de député·es vu·es présent·es.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature }: ThemeParams) => {
        const filters = { filters: { legislature: legislature } };
        const [semaine, journaliere, presents] = await Promise.all([
            statisticsGateway.fetchStat("acteurs", "presence-moyenne-jour-semaine", filters),
            statisticsGateway.fetchStat("acteurs", "presence-moyenne-journaliere", filters),
            statisticsGateway.fetchStat("acteurs", "presence-moyenne-deputes-presents", filters),
        ]);
        const series = seriesOf(semaine).map((s) => ({ ...s, items: s.items.map((i) => ({ ...i, label: sansPrefixe(i.label) })) }));
        // Après retrait du préfixe, l'ordre lundi → dimanche doit être
        // repris de la série d'origine (le tri alphabétique le casserait).
        const ordre = seriesOf(semaine)[0]?.items.map((i) => sansPrefixe(i.label)) ?? [];
        const dataset = toMultiSeriesDataset(series);
        dataset.data.sort((a, b) => ordre.indexOf(String(a.label)) - ordre.indexOf(String(b.label)));

        return {
            "chart-presence-jour-semaine": dataset,
            "chart-presence-journaliere": toMultiSeriesDataset(seriesOf(journaliere)),
            "chart-presence-deputes-presents": { data: pointsOf(presents) },
        };
    },
    blocks: [
        { type: "chart", colSpan: 4, config: chart("chart-presence-jour-semaine"), formulas: [F_PRESENCE_JOUR_SEMAINE] },
        { type: "chart", colSpan: 4, config: chart("chart-presence-journaliere"), formulas: [F_PRESENCE_JOUR_SEANCE, F_PRESENCE_JOUR_TOUS_LIEUX] },
        { type: "chart", colSpan: 4, config: chart("chart-presence-deputes-presents"), formulas: [F_PRESENCE_DEPUTES_PRESENTS] },
    ],
});
