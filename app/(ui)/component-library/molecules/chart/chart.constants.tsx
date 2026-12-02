import { BarChartLib } from "@/app/(ui)/component-library/molecules/chart/bar-chart/bar-chart-lib";
import { PieChartLib } from "@/app/(ui)/component-library/molecules/chart/pie-chart/pie-chart-lib";
import { LineChartLib } from "@/app/(ui)/component-library/molecules/chart/line-chart/line-chart-lib";
import { StackedBarChartLib } from "@/app/(ui)/component-library/molecules/chart/bar-chart/stacked-bar-chart-lib";
import { ScatterChartLib } from "@/app/(ui)/component-library/molecules/chart/point-chart/scatter-chart-lib";
import { DashedLineChartLib } from "@/app/(ui)/component-library/molecules/chart/line-chart/dashed-line-chart-lib";
import { DonutChartLib } from "@/app/(ui)/component-library/molecules/chart/pie-chart/donut-chart-lib";
import { RadarChartLib } from "@/app/(ui)/component-library/molecules/chart/radar-chart/radar-chart-lib";
import { ChartLoadingFrame, LazyBarChartLib } from "@/app/(ui)/component-library/molecules/chart/lazy-charts";

const CODE_LAZY_CHART = `// Même API que BarChartLib ; le code de @mui/x-charts n'est téléchargé qu'au premier affichage.
// Un cadre de même hauteur occupe la place pendant ce temps. Existe pour chaque graphique (LazyLineChartLib…).
import { LazyBarChartLib } from "@/app/(ui)/component-library/molecules/chart/lazy-charts";

LazyBarChartLib.preload(); // facultatif : lance le téléchargement plus tôt

<LazyBarChartLib title="Votes par mois" data={monthlyVotes} />`;

const CODE_CHART_LOADING_FRAME = `// Graphique en attente de ses données, sans charger @mui/x-charts.
<ChartLoadingFrame title="Votes par mois" subtitle="En attente des données" />`;

const CODE_BAR_CHART_DEFAULT = `const monthlyVotes = [
  { label: "Jan", value: 12 },
  { label: "Fév", value: 18 },
  { label: "Mars", value: 21 },
  { label: "Avr", value: 17 },
];

<BarChartLib
  title="Votes mensuels"
  subtitle="Série simple générique"
  data={monthlyVotes}
/>`;

const CODE_BAR_CHART_PARLIAMENT = `const votesParGroupe = [
  { label: "LFI-NFP", value: 72 },
  { label: "RN", value: 88 },
  { label: "EPR", value: 96 },
  { label: "SOC", value: 41 },
];

<BarChartLib
  title="Votes par groupe"
  subtitle="Répartition des votes exprimés"
  variant="parliament-group"
  data={votesParGroupe}
/>`;

const CODE_BAR_CHART_MULTI_DEFAULT = `const monthlyComparison = [
  { label: "Jan", majorite: 12, opposition: 18 },
  { label: "Fév", majorite: 15, opposition: 16 },
  { label: "Mars", majorite: 19, opposition: 14 },
];

<BarChartLib
  title="Comparaison mensuelle"
  subtitle="Multi-séries générique"
  data={monthlyComparison}
  series={[
    { dataKey: "majorite", label: "Majorité" },
    { dataKey: "opposition", label: "Opposition" },
  ]}
/>`;

const CODE_BAR_CHART_MULTI_PARLIAMENT = `const activiteMensuelle = [
  { label: "Jan", RN: 12, EPR: 18, SOC: 9 },
  { label: "Fév", RN: 15, EPR: 16, SOC: 11 },
  { label: "Mars", RN: 19, EPR: 14, SOC: 13 },
];

<BarChartLib
  title="Activité mensuelle"
  subtitle="Comparaison par groupe"
  variant="parliament-group"
  data={activiteMensuelle}
  series={[
    { dataKey: "RN", label: "RN" },
    { dataKey: "EPR", label: "EPR" },
    { dataKey: "SOC", label: "SOC" },
  ]}
/>`;

const CODE_PIE_CHART_DEFAULT = `const participationData = [
  { label: "Présents", value: 421 },
  { label: "Absents", value: 156 },
  { label: "Excusés", value: 23 },
];

<PieChartLib
  title="Participation"
  subtitle="Répartition générique"
  data={participationData}
/>`;

const CODE_PIE_CHART_PARLIAMENT = `const votesParGroupe = [
  { label: "LFI-NFP", value: 72 },
  { label: "RN", value: 88 },
  { label: "EPR", value: 96 },
  { label: "SOC", value: 41 },
];

<PieChartLib
  title="Répartition"
  subtitle="Votes exprimés par groupe"
  variant="parliament-group"
  data={votesParGroupe}
/>`;

const CODE_DONUT_CHART_DEFAULT = `const presenceData = [
  { id: "present", label: "Présents", value: 421 },
  { id: "absent", label: "Absents", value: 156 },
];

<DonutChartLib
  title="Présence"
  data={presenceData}
/>`;

const CODE_DONUT_CHART_PARLIAMENT = `const repartitionSieges = [
  { id: "rn", label: "RN", value: 122 },
  { id: "epr", label: "EPR", value: 91 },
  { id: "lfi", label: "LFI-NFP", value: 71 },
  { id: "soc", label: "SOC", value: 69 },
];

<DonutChartLib
  title="Répartition des sièges"
  subtitle="Assemblée nationale"
  variant="parliament-group"
  data={repartitionSieges}
/>`;

const CODE_LINE_CHART_DEFAULT = `const evolutionData = [
  { label: "Jan", value: 12 },
  { label: "Fév", value: 18 },
  { label: "Mars", value: 21 },
  { label: "Avr", value: 17 },
];

<LineChartLib
  title="Évolution"
  subtitle="Série simple générique"
  data={evolutionData}
/>`;

const CODE_LINE_CHART_PARLIAMENT = `const evolutionSoc = [
  { label: "Jan", value: 12 },
  { label: "Fév", value: 18 },
  { label: "Mars", value: 21 },
  { label: "Avr", value: 17 },
];

<LineChartLib
  title="Évolution du groupe SOC"
  subtitle="Série simple avec couleur métier"
  variant="parliament-group"
  groupLabel="SOC"
  data={evolutionSoc}
/>`;

const CODE_LINE_CHART_MULTI_DEFAULT = `const lineComparison = [
  { label: "Jan", majorite: 12, opposition: 18 },
  { label: "Fév", majorite: 15, opposition: 16 },
  { label: "Mars", majorite: 19, opposition: 14 },
  { label: "Avr", majorite: 17, opposition: 13 },
];

<LineChartLib
  title="Évolution comparée"
  subtitle="Multi-séries générique"
  data={lineComparison}
  series={[
    { dataKey: "majorite", label: "Majorité" },
    { dataKey: "opposition", label: "Opposition" },
  ]}
/>`;

const CODE_LINE_CHART_MULTI_PARLIAMENT = `const lineGroups = [
  { label: "Jan", RN: 12, EPR: 18, SOC: 9 },
  { label: "Fév", RN: 15, EPR: 16, SOC: 11 },
  { label: "Mars", RN: 19, EPR: 14, SOC: 13 },
  { label: "Avr", RN: 17, EPR: 12, SOC: 15 },
];

<LineChartLib
  title="Évolution des groupes"
  subtitle="Multi-séries métier"
  variant="parliament-group"
  data={lineGroups}
  series={[
    { dataKey: "RN", label: "RN" },
    { dataKey: "EPR", label: "EPR" },
    { dataKey: "SOC", label: "SOC" },
  ]}
/>`;

const CODE_DASHED_LINE_CHART_DEFAULT = `const monthlyEstimate = [
  { label: "Jan", value: 12 },
  { label: "Fév", value: 18 },
  { label: "Mars", value: 21 },
  { label: "Avr", value: 17 },
];

<DashedLineChartLib
  title="Activité mensuelle estimée"
  subtitle="Version générique"
  data={monthlyEstimate}
/>`;

const CODE_DASHED_LINE_CHART_PARLIAMENT = `const monthlyEstimateEpr = [
  { label: "Jan", value: 12 },
  { label: "Fév", value: 18 },
  { label: "Mars", value: 21 },
  { label: "Avr", value: 17 },
];

<DashedLineChartLib
  title="Activité mensuelle estimée EPR"
  subtitle="Version métier"
  variant="parliament-group"
  groupLabel="EPR"
  data={monthlyEstimateEpr}
/>`;

const CODE_DASHED_LINE_CHART_MULTI_DEFAULT = `const dashedComparison = [
  { label: "Jan", projectionA: 12, projectionB: 18 },
  { label: "Fév", projectionA: 15, projectionB: 16 },
  { label: "Mars", projectionA: 19, projectionB: 14 },
  { label: "Avr", projectionA: 17, projectionB: 13 },
];

<DashedLineChartLib
  title="Projection comparée"
  subtitle="Multi-séries générique"
  data={dashedComparison}
  series={[
    { dataKey: "projectionA", label: "Projection A" },
    { dataKey: "projectionB", label: "Projection B" },
  ]}
/>`;

const CODE_DASHED_LINE_CHART_MULTI_PARLIAMENT = `const dashedGroups = [
  { label: "Jan", RN: 12, EPR: 18, SOC: 9 },
  { label: "Fév", RN: 15, EPR: 16, SOC: 11 },
  { label: "Mars", RN: 19, EPR: 14, SOC: 13 },
  { label: "Avr", RN: 17, EPR: 12, SOC: 15 },
];

<DashedLineChartLib
  title="Projection des groupes"
  subtitle="Multi-séries métier"
  variant="parliament-group"
  data={dashedGroups}
  series={[
    { dataKey: "RN", label: "RN" },
    { dataKey: "EPR", label: "EPR" },
    { dataKey: "SOC", label: "SOC" },
  ]}
/>`;

const CODE_STACKED_CHART = `const votesStackedData = [
  { label: "LFI-NFP", pour: 12, contre: 30, abstention: 4 },
  { label: "EPR", pour: 40, contre: 8, abstention: 2 },
  { label: "RN", pour: 9, contre: 27, abstention: 6 },
];

<StackedBarChartLib
  title="Votes par groupe"
  subtitle="Pour / Contre / Abstention"
  data={votesStackedData}
/>`;

const CODE_SCATTER_CHART_DEFAULT = `const genericScatterSeries = [
  {
    id: "serie-a",
    label: "Série A",
    data: [
      { id: "a-1", x: 12, y: 45 },
      { id: "a-2", x: 18, y: 38 },
      { id: "a-3", x: 25, y: 61 },
    ],
  },
  {
    id: "serie-b",
    label: "Série B",
    data: [
      { id: "b-1", x: 10, y: 52 },
      { id: "b-2", x: 22, y: 48 },
      { id: "b-3", x: 29, y: 57 },
    ],
  },
];

<ScatterChartLib
  title="Nuage de points"
  subtitle="Version générique"
  xLabel="Axe X"
  yLabel="Axe Y"
  series={genericScatterSeries}
/>`;

const CODE_SCATTER_CHART_SEUILS = `// Une rangée par catégorie : y = rang + petit décalage ; graduations nommées.
<ScatterChartLib
  title="Participation par session"
  xMin={40}
  xMax={100}
  xSuffix="%"
  yTicks={[{ value: 0, label: "2024-2025" }, { value: 1, label: "2025-2026" }]}
  markerSize={4}
  referenceLines={[{ x: 50, label: "½" }, { x: 200 / 3, label: "2/3" }]}
  series={[
    { id: "sous", label: "Sous le seuil", color: "var(--ui-danger)",
      data: [{ id: "s-1", x: 48, y: 0.1, label: "Député A · 48 %" }] },
    // ...
  ]}
/>`;

const CODE_SCATTER_CHART_DEUX_AXES = `// Seuils sur les deux axes : repère vertical { x }, horizontal { y }.
<ScatterChartLib
  title="Votes solennels et tous les scrutins"
  xMin={0} xMax={100} xSuffix="%"
  yMin={0} yMax={100} ySuffix="%"
  referenceLines={[{ x: 200 / 3, label: "2/3" }, { y: 200 / 3, label: "2/3" }]}
  series={parSeuil}
  // Sélecteur « Couleur » : mêmes points, autres séries.
  colorings={[
    { id: "seuil", label: "Seuil", series: parSeuil },
    { id: "groupe", label: "Groupe politique", series: parGroupe },
  ]}
/>`;

const deuxAxesScatterSeries = [
    {
        id: "sans",
        label: "Au-dessus des 2/3 sur les deux axes",
        color: "var(--ui-success)",
        data: [{ id: "d-1", x: 95, y: 78, label: "Député A" }, { id: "d-2", x: 88, y: 70, label: "Député B" }],
    },
    {
        id: "simule",
        label: "Sous les 2/3 en ordonnée seulement",
        color: "var(--ui-danger)",
        data: [
            { id: "d-3", x: 92, y: 31, label: "Député C" },
            { id: "d-4", x: 80, y: 18, label: "Député D" },
            { id: "d-5", x: 70, y: 45, label: "Député E" },
        ],
    },
];

const deuxAxesParGroupe = [
    { id: "RN", label: "RN", color: "var(--chart-1)", data: [{ id: "d-1", x: 95, y: 78, label: "Député A" }, { id: "d-3", x: 92, y: 31, label: "Député C" }] },
    { id: "EPR", label: "EPR", color: "var(--chart-2)", data: [{ id: "d-2", x: 88, y: 70, label: "Député B" }, { id: "d-4", x: 80, y: 18, label: "Député D" }, { id: "d-5", x: 70, y: 45, label: "Député E" }] },
];

const CODE_SCATTER_CHART_PARLIAMENT = `const activitySeries = [
  {
    id: "lfi",
    label: "LFI-NFP",
    data: [
      { id: "lfi-1", x: 128, y: 91 },
      { id: "lfi-2", x: 154, y: 83 },
      { id: "lfi-3", x: 98, y: 89 },
    ],
  },
  {
    id: "epr",
    label: "EPR",
    data: [
      { id: "epr-1", x: 77, y: 95 },
      { id: "epr-2", x: 66, y: 93 },
      { id: "epr-3", x: 12, y: 97 },
    ],
  },
  {
    id: "rn",
    label: "RN",
    data: [
      { id: "rn-1", x: 42, y: 88 },
      { id: "rn-2", x: 185, y: 64 },
      { id: "rn-3", x: 21, y: 72 },
    ],
  },
];

<ScatterChartLib
  title="Activité parlementaire"
  subtitle="Amendements déposés vs présence"
  variant="parliament-group"
  xLabel="Amendements déposés"
  yLabel="Présence (%)"
  series={activitySeries}
/>`;

const CODE_RADAR_CHART_DEFAULT = `<RadarChartLib
  title="Profil d'activité"
  subtitle="Un axe par dimension, 0 au centre, 100 au bord"
  axes={["Présence", "Amendements", "Questions", "Rapports", "Interventions"]}
  series={[
    { id: "a", label: "Député A", data: [82, 40, 65, 20, 55] },
    { id: "b", label: "Député B", data: [60, 85, 30, 70, 45] },
  ]}
/>`;

const CODE_RADAR_CHART_PARLIAMENT = `// N groupes = N axes ; une série par groupe, sélectionnable par puces.
<RadarChartLib
  title="Proximité de vote"
  variant="parliament-group"
  valueSuffix="%"
  selectable
  defaultSelected={["SOC"]}
  maxSelected={3}
  coloredAxes // libellés d'axes dans la couleur de chaque groupe
  axes={["LFI", "ECOS", "SOC", "EPR", "DR", "RN"]}
  series={[
    { id: "SOC", label: "SOC", data: [78, 88, 100, 55, 40, 30] },
    // ...une série par groupe
  ]}
/>`;

const radarAxesGroupes = ["LFI", "ECOS", "SOC", "EPR", "DR", "RN"];
const radarSeriesGroupes = [
    { id: "LFI", label: "LFI", data: [100, 85, 78, 30, 22, 25] },
    { id: "ECOS", label: "ECOS", data: [85, 100, 88, 42, 30, 24] },
    { id: "SOC", label: "SOC", data: [78, 88, 100, 55, 40, 30] },
    { id: "EPR", label: "EPR", data: [30, 42, 55, 100, 82, 48] },
    { id: "DR", label: "DR", data: [22, 30, 40, 82, 100, 62] },
    { id: "RN", label: "RN", data: [25, 24, 30, 48, 62, 100] },
];

const votesParGroupe = [
    { label: "LFI-NFP", value: 72 },
    { label: "RN", value: 88 },
    { label: "EPR", value: 96 },
    { label: "SOC", value: 41 },
    { label: "LR", value: 41 },
    { label: "ECOS", value: 41 },
    { label: "LIOT", value: 41 },
];

const monthlyVotes = [
    { label: "Jan", value: 12 },
    { label: "Fév", value: 18 },
    { label: "Mars", value: 21 },
    { label: "Avr", value: 17 },
];

const monthlyComparison = [
    { label: "Jan", majorite: 12, opposition: 18 },
    { label: "Fév", majorite: 15, opposition: 16 },
    { label: "Mars", majorite: 19, opposition: 14 },
];

const activiteMensuelle = [
    { label: "Jan", RN: 12, EPR: 18, SOC: 9 },
    { label: "Fév", RN: 15, EPR: 16, SOC: 11 },
    { label: "Mars", RN: 19, EPR: 14, SOC: 13 },
];

const participationData = [
    { label: "Présents", value: 421 },
    { label: "Absents", value: 156 },
    { label: "Excusés", value: 23 },
];

const presenceData = [
    { id: "present", label: "Présents", value: 421 },
    { id: "absent", label: "Absents", value: 156 },
];

const repartitionSieges = [
    { id: "rn", label: "RN", value: 122 },
    { id: "epr", label: "EPR", value: 91 },
    { id: "lfi", label: "LFI-NFP", value: 71 },
    { id: "soc", label: "SOC", value: 69 },
];

const evolutionData = [
    { label: "Jan", value: 12 },
    { label: "Fév", value: 18 },
    { label: "Mars", value: 21 },
    { label: "Avr", value: 17 },
];

const lineComparison = [
    { label: "Jan", majorite: 12, opposition: 18 },
    { label: "Fév", majorite: 15, opposition: 16 },
    { label: "Mars", majorite: 19, opposition: 14 },
    { label: "Avr", majorite: 17, opposition: 13 },
];

const lineGroups = [
    { label: "Jan", RN: 12, EPR: 18, SOC: 9 },
    { label: "Fév", RN: 15, EPR: 16, SOC: 11 },
    { label: "Mars", RN: 19, EPR: 14, SOC: 13 },
    { label: "Avr", RN: 17, EPR: 12, SOC: 15 },
];

const dashedComparison = [
    { label: "Jan", projectionA: 12, projectionB: 18 },
    { label: "Fév", projectionA: 15, projectionB: 16 },
    { label: "Mars", projectionA: 19, projectionB: 14 },
    { label: "Avr", projectionA: 17, projectionB: 13 },
];

const dashedGroups = [
    { label: "Jan", RN: 12, EPR: 18, SOC: 9 },
    { label: "Fév", RN: 15, EPR: 16, SOC: 11 },
    { label: "Mars", RN: 19, EPR: 14, SOC: 13 },
    { label: "Avr", RN: 17, EPR: 12, SOC: 15 },
];

const votesStackedData = [
    { label: "LFI-NFP", pour: 12, contre: 30, abstention: 4 },
    { label: "EPR", pour: 40, contre: 8, abstention: 2 },
    { label: "RN", pour: 9, contre: 27, abstention: 6 },
];

/** Nuage « en bandes » : une rangée par catégorie (y entier + petit décalage), couleur d'état, info-bulle nommée. */
const seuilsScatterSeries = [
    {
        id: "sous",
        label: "Sous le seuil",
        color: "var(--ui-danger)",
        data: [
            { id: "s-1", x: 48, y: 0.1, label: "Député A · 48 %" },
            { id: "s-2", x: 61, y: 0.9, label: "Député B · 61 %" },
        ],
    },
    {
        id: "juste",
        label: "Juste au-dessus",
        color: "var(--ui-warning)",
        data: [
            { id: "j-1", x: 67, y: -0.2, label: "Député C · 67 %" },
            { id: "j-2", x: 70, y: 1.15, label: "Député D · 70 %" },
        ],
    },
    {
        id: "large",
        label: "Marge confortable",
        color: "var(--ui-success)",
        data: [
            { id: "l-1", x: 82, y: 0.2, label: "Député E · 82 %" },
            { id: "l-2", x: 95, y: -0.1, label: "Député F · 95 %" },
            { id: "l-3", x: 88, y: 1, label: "Député G · 88 %" },
            { id: "l-4", x: 100, y: 0.85, label: "Député H · 100 %" },
        ],
    },
];

const genericScatterSeries = [
    {
        id: "serie-a",
        label: "Série A",
        data: [
            { id: "a-1", x: 12, y: 45 },
            { id: "a-2", x: 18, y: 38 },
            { id: "a-3", x: 25, y: 61 },
        ],
    },
    {
        id: "serie-b",
        label: "Série B",
        data: [
            { id: "b-1", x: 10, y: 52 },
            { id: "b-2", x: 22, y: 48 },
            { id: "b-3", x: 29, y: 57 },
        ],
    },
];

const activitySeries = [
    {
        id: "lfi",
        label: "LFI-NFP",
        data: [
            { id: "lfi-1", x: 128, y: 91 },
            { id: "lfi-2", x: 154, y: 83 },
            { id: "lfi-3", x: 98, y: 89 },
        ],
    },
    {
        id: "epr",
        label: "EPR",
        data: [
            { id: "epr-1", x: 77, y: 95 },
            { id: "epr-2", x: 66, y: 93 },
            { id: "epr-3", x: 12, y: 97 },
            { id: "epr-4", x: 15, y: 100 },
            { id: "epr-5", x: 45, y: 29 },
        ],
    },
    {
        id: "rn",
        label: "RN",
        data: [
            { id: "rn-1", x: 42, y: 88 },
            { id: "rn-2", x: 185, y: 64 },
            { id: "rn-3", x: 21, y: 72 },
        ],
    },
];

export const getChartSection = () => [
    {
        title: "Bar chart · simple · default",
        code: CODE_BAR_CHART_DEFAULT,
        component: (
            <BarChartLib
                title="Votes mensuels"
                subtitle="Série simple générique"
                data={monthlyVotes}
            />
        ),
    },
    {
        title: "Bar chart · simple · parliament-group",
        code: CODE_BAR_CHART_PARLIAMENT,
        component: (
            <BarChartLib
                title="Votes par groupe"
                subtitle="Répartition des votes exprimés"
                variant="parliament-group"
                data={votesParGroupe}
            />
        ),
    },
    {
        title: "Bar chart · multi-series · default",
        code: CODE_BAR_CHART_MULTI_DEFAULT,
        component: (
            <BarChartLib
                title="Comparaison mensuelle"
                subtitle="Multi-séries générique"
                data={monthlyComparison}
                series={[
                    { dataKey: "majorite", label: "Majorité" },
                    { dataKey: "opposition", label: "Opposition" },
                ]}
            />
        ),
    },
    {
        title: "Bar chart · multi-series · parliament-group",
        code: CODE_BAR_CHART_MULTI_PARLIAMENT,
        component: (
            <BarChartLib
                title="Activité mensuelle"
                subtitle="Comparaison par groupe"
                variant="parliament-group"
                data={activiteMensuelle}
                series={[
                    { dataKey: "RN", label: "RN" },
                    { dataKey: "EPR", label: "EPR" },
                    { dataKey: "SOC", label: "SOC" },
                ]}
            />
        ),
    },
    {
        title: "Pie chart · default",
        code: CODE_PIE_CHART_DEFAULT,
        component: (
            <PieChartLib
                title="Participation"
                subtitle="Répartition générique"
                data={participationData}
            />
        ),
    },
    {
        title: "Pie chart · parliament-group",
        code: CODE_PIE_CHART_PARLIAMENT,
        component: (
            <PieChartLib
                title="Répartition"
                subtitle="Votes exprimés par groupe"
                variant="parliament-group"
                data={votesParGroupe}
            />
        ),
    },
    {
        title: "Donut chart · default",
        code: CODE_DONUT_CHART_DEFAULT,
        component: (
            <DonutChartLib
                title="Présence"
                data={presenceData}
            />
        ),
    },
    {
        title: "Donut chart · parliament-group",
        code: CODE_DONUT_CHART_PARLIAMENT,
        component: (
            <DonutChartLib
                title="Répartition des sièges"
                subtitle="Assemblée nationale"
                variant="parliament-group"
                data={repartitionSieges}
            />
        ),
    },
    {
        title: "Line chart · simple · default",
        code: CODE_LINE_CHART_DEFAULT,
        component: (
            <LineChartLib
                title="Évolution"
                subtitle="Série simple générique"
                data={evolutionData}
            />
        ),
    },
    {
        title: "Line chart · simple · parliament-group",
        code: CODE_LINE_CHART_PARLIAMENT,
        component: (
            <LineChartLib
                title="Évolution du groupe SOC"
                subtitle="Série simple avec couleur métier"
                variant="parliament-group"
                groupLabel="SOC"
                data={evolutionData}
            />
        ),
    },
    {
        title: "Line chart · multi-series · default",
        code: CODE_LINE_CHART_MULTI_DEFAULT,
        component: (
            <LineChartLib
                title="Évolution comparée"
                subtitle="Multi-séries générique"
                data={lineComparison}
                series={[
                    { dataKey: "majorite", label: "Majorité" },
                    { dataKey: "opposition", label: "Opposition" },
                ]}
            />
        ),
    },
    {
        title: "Line chart · multi-series · parliament-group",
        code: CODE_LINE_CHART_MULTI_PARLIAMENT,
        component: (
            <LineChartLib
                title="Évolution des groupes"
                subtitle="Multi-séries métier"
                variant="parliament-group"
                data={lineGroups}
                series={[
                    { dataKey: "RN", label: "RN" },
                    { dataKey: "EPR", label: "EPR" },
                    { dataKey: "SOC", label: "SOC" },
                ]}
            />
        ),
    },
    {
        title: "Stacked bar chart",
        code: CODE_STACKED_CHART,
        component: (
            <StackedBarChartLib
                title="Votes par groupe"
                subtitle="Pour / Contre / Abstention"
                data={votesStackedData}
            />
        ),
    },
    {
        title: "Dashed line chart · default",
        code: CODE_DASHED_LINE_CHART_DEFAULT,
        component: (
            <DashedLineChartLib
                title="Activité mensuelle estimée"
                subtitle="Version générique"
                data={evolutionData}
            />
        ),
    },
    {
        title: "Dashed line chart · parliament-group",
        code: CODE_DASHED_LINE_CHART_PARLIAMENT,
        component: (
            <DashedLineChartLib
                title="Activité mensuelle estimée EPR"
                subtitle="Version métier"
                variant="parliament-group"
                groupLabel="EPR"
                data={evolutionData}
            />
        ),
    },
    {
        title: "Dashed line chart · multi-series · default",
        code: CODE_DASHED_LINE_CHART_MULTI_DEFAULT,
        component: (
            <DashedLineChartLib
                title="Projection comparée"
                subtitle="Multi-séries générique"
                data={dashedComparison}
                series={[
                    { dataKey: "projectionA", label: "Projection A" },
                    { dataKey: "projectionB", label: "Projection B" },
                ]}
            />
        ),
    },
    {
        title: "Dashed line chart · multi-series · parliament-group",
        code: CODE_DASHED_LINE_CHART_MULTI_PARLIAMENT,
        component: (
            <DashedLineChartLib
                title="Projection des groupes"
                subtitle="Multi-séries métier"
                variant="parliament-group"
                data={dashedGroups}
                series={[
                    { dataKey: "RN", label: "RN" },
                    { dataKey: "EPR", label: "EPR" },
                    { dataKey: "SOC", label: "SOC" },
                ]}
            />
        ),
    },
    {
        title: "Scatter chart · default",
        code: CODE_SCATTER_CHART_DEFAULT,
        component: (
            <ScatterChartLib
                title="Nuage de points"
                subtitle="Version générique"
                xLabel="Axe X"
                yLabel="Axe Y"
                series={genericScatterSeries}
            />
        ),
    },
    {
        title: "Scatter chart · parliament-group",
        code: CODE_SCATTER_CHART_PARLIAMENT,
        component: (
            <ScatterChartLib
                title="Activité parlementaire"
                subtitle="Amendements déposés vs présence"
                variant="parliament-group"
                xLabel="Amendements déposés"
                yLabel="Présence (%)"
                series={activitySeries}
            />
        ),
    },
    {
        title: "Scatter chart · rangées et seuils",
        code: CODE_SCATTER_CHART_SEUILS,
        component: (
            <ScatterChartLib
                title="Participation par session"
                subtitle="Un point par député ; seuils en pointillés"
                xLabel="Participation"
                xMin={40}
                xMax={100}
                xSuffix="%"
                yTicks={[{ value: 0, label: "2024-2025" }, { value: 1, label: "2025-2026" }]}
                markerSize={4}
                referenceLines={[{ x: 50, label: "½" }, { x: 200 / 3, label: "2/3" }]}
                series={seuilsScatterSeries}
            />
        ),
    },
    {
        title: "Scatter chart · seuils sur les deux axes, choix des couleurs",
        code: CODE_SCATTER_CHART_DEUX_AXES,
        component: (
            <ScatterChartLib
                title="Votes solennels et tous les scrutins"
                subtitle="Repères verticaux et horizontaux, unité sur les deux axes"
                xLabel="Votes solennels"
                yLabel="Tous les scrutins"
                xMin={0}
                xMax={100}
                xSuffix="%"
                yMin={0}
                yMax={100}
                ySuffix="%"
                referenceLines={[{ x: 200 / 3, label: "2/3" }, { y: 200 / 3, label: "2/3" }]}
                series={deuxAxesScatterSeries}
                colorings={[
                    { id: "seuil", label: "Seuil", series: deuxAxesScatterSeries },
                    { id: "groupe", label: "Groupe politique", series: deuxAxesParGroupe },
                ]}
            />
        ),
    },
    {
        title: "Radar chart · default",
        code: CODE_RADAR_CHART_DEFAULT,
        component: (
            <RadarChartLib
                title="Profil d'activité"
                subtitle="Un axe par dimension, 0 au centre, 100 au bord"
                axes={["Présence", "Amendements", "Questions", "Rapports", "Interventions"]}
                series={[
                    { id: "a", label: "Député A", data: [82, 40, 65, 20, 55] },
                    { id: "b", label: "Député B", data: [60, 85, 30, 70, 45] },
                ]}
            />
        ),
    },
    {
        title: "Radar chart · parliament-group · sélectionnable",
        code: CODE_RADAR_CHART_PARLIAMENT,
        component: (
            <RadarChartLib
                title="Proximité de vote"
                subtitle="Cliquez sur un groupe pour l'afficher (3 au plus)"
                variant="parliament-group"
                valueSuffix="%"
                selectable
                defaultSelected={["SOC"]}
                maxSelected={3}
                coloredAxes
                axes={radarAxesGroupes}
                series={radarSeriesGroupes}
            />
        ),
    },
    {
        title: "Chargement à la demande · LazyBarChartLib",
        code: CODE_LAZY_CHART,
        component: (
            <LazyBarChartLib title="Votes par mois" subtitle="Code du graphique chargé à son premier affichage" data={monthlyVotes} />
        ),
    },
    {
        title: "Cadre de chargement · ChartLoadingFrame",
        code: CODE_CHART_LOADING_FRAME,
        component: <ChartLoadingFrame title="Votes par mois" subtitle="En attente des données" />,
    },
];