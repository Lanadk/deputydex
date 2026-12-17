import { BarChartLib } from "@/app/(ui)/component-library/molecules/chart/bar-chart/bar-chart-lib";
import { PieChartLib } from "@/app/(ui)/component-library/molecules/chart/pie-chart/pie-chart-lib";
import { LineChartLib } from "@/app/(ui)/component-library/molecules/chart/line-chart/line-chart-lib";
import { StackedBarChartLib } from "@/app/(ui)/component-library/molecules/chart/bar-chart/stacked-bar-chart-lib";
import { ScatterChartLib } from "@/app/(ui)/component-library/molecules/chart/point-chart/scatter-chart-lib";
import { DashedLineChartLib } from "@/app/(ui)/component-library/molecules/chart/line-chart/dashed-line-chart-lib";
import { DonutChartLib } from "@/app/(ui)/component-library/molecules/chart/pie-chart/donut-chart-lib";
import { RadarChartLib } from "@/app/(ui)/component-library/molecules/chart/radar-chart/radar-chart-lib";
import { ChartLoadingFrame, LazyBarChartLib } from "@/app/(ui)/component-library/molecules/chart/lazy-charts";
import type { ChartColorByLabel } from "@/app/(ui)/component-library/molecules/chart/theme/chart-colors";

/** Couleur fixe par catégorie : une région garde sa couleur d'un graphique à l'autre, quel que soit l'ordre des données. */
const REGION_COLORS: Record<string, string> = {
    Nord: "var(--lana-chart-1)",
    Sud: "var(--lana-chart-2)",
    Est: "var(--lana-chart-3)",
    Ouest: "var(--lana-chart-4)",
    Centre: "var(--lana-chart-5)",
    Outre: "var(--lana-chart-6)",
};

const regionColor: ChartColorByLabel = (label) => REGION_COLORS[label];

const CODE_REGION_COLOR = `// Couleur fixe par libellé ; un libellé inconnu prend la palette (--chart-1…8).
const REGION_COLORS: Record<string, string> = {
  Nord: "var(--lana-chart-1)",
  Sud: "var(--lana-chart-2)",
  Est: "var(--lana-chart-3)",
  Ouest: "var(--lana-chart-4)",
};
const regionColor: ChartColorByLabel = (label) => REGION_COLORS[label];`;

const CODE_LAZY_CHART = `// Même API que BarChartLib ; le code de @mui/x-charts n'est téléchargé qu'au premier affichage.
// Un cadre de même hauteur occupe la place pendant ce temps. Existe pour chaque graphique (LazyLineChartLib…).
import { LazyBarChartLib } from "@/app/(ui)/component-library/molecules/chart/lazy-charts";

LazyBarChartLib.preload(); // facultatif : lance le téléchargement plus tôt

<LazyBarChartLib title="Ventes par mois" data={monthlySales} />`;

const CODE_CHART_LOADING_FRAME = `// Graphique en attente de ses données, sans charger @mui/x-charts.
<ChartLoadingFrame title="Ventes par mois" subtitle="En attente des données" />`;

const CODE_BAR_CHART_DEFAULT = `const monthlySales = [
  { label: "Jan", value: 12 },
  { label: "Fév", value: 18 },
  { label: "Mars", value: 21 },
  { label: "Avr", value: 17 },
];

<BarChartLib
  title="Ventes mensuelles"
  subtitle="Série simple, palette par défaut"
  data={monthlySales}
/>`;

const CODE_BAR_CHART_COLOR_BY_LABEL = `${CODE_REGION_COLOR}

const salesByRegion = [
  { label: "Nord", value: 72 },
  { label: "Sud", value: 88 },
  { label: "Est", value: 96 },
  { label: "Ouest", value: 41 },
];

// Série simple + colorByLabel : une couleur par barre, sans légende.
<BarChartLib
  title="Ventes par région"
  subtitle="Une couleur par catégorie"
  colorByLabel={regionColor}
  data={salesByRegion}
/>`;

const CODE_BAR_CHART_MULTI_DEFAULT = `const monthlyComparison = [
  { label: "Jan", online: 12, store: 18 },
  { label: "Fév", online: 15, store: 16 },
  { label: "Mars", online: 19, store: 14 },
];

<BarChartLib
  title="Comparaison mensuelle"
  subtitle="Multi-séries, palette par défaut"
  data={monthlyComparison}
  series={[
    { dataKey: "online", label: "En ligne" },
    { dataKey: "store", label: "En magasin" },
  ]}
/>`;

const CODE_BAR_CHART_MULTI_COLOR_BY_LABEL = `const monthlyByRegion = [
  { label: "Jan", nord: 12, sud: 18, est: 9 },
  { label: "Fév", nord: 15, sud: 16, est: 11 },
  { label: "Mars", nord: 19, sud: 14, est: 13 },
];

// Multi-séries : colorByLabel reçoit le libellé de chaque série.
<BarChartLib
  title="Ventes mensuelles par région"
  subtitle="Une couleur par série"
  colorByLabel={regionColor}
  data={monthlyByRegion}
  series={[
    { dataKey: "nord", label: "Nord" },
    { dataKey: "sud", label: "Sud" },
    { dataKey: "est", label: "Est" },
  ]}
/>`;

const CODE_PIE_CHART_DEFAULT = `const channelData = [
  { label: "En ligne", value: 421 },
  { label: "En magasin", value: 156 },
  { label: "Par téléphone", value: 23 },
];

<PieChartLib
  title="Canaux de vente"
  subtitle="Palette par défaut"
  data={channelData}
/>`;

const CODE_PIE_CHART_COLOR_BY_LABEL = `<PieChartLib
  title="Répartition"
  subtitle="Ventes par région"
  colorByLabel={regionColor}
  data={salesByRegion}
/>`;

const CODE_DONUT_CHART_DEFAULT = `const statusData = [
  { id: "done", label: "Terminées", value: 421 },
  { id: "pending", label: "En attente", value: 156 },
];

<DonutChartLib
  title="Commandes"
  data={statusData}
/>`;

const CODE_DONUT_CHART_COLOR_BY_LABEL = `const storesByRegion = [
  { id: "nord", label: "Nord", value: 122 },
  { id: "sud", label: "Sud", value: 91 },
  { id: "est", label: "Est", value: 71 },
  // Une couleur explicite l'emporte sur colorByLabel.
  { id: "ouest", label: "Ouest", value: 69, color: "var(--lana-chart-8)" },
];

<DonutChartLib
  title="Magasins par région"
  subtitle="Couleur explicite prioritaire"
  colorByLabel={regionColor}
  data={storesByRegion}
/>`;

const CODE_LINE_CHART_DEFAULT = `const trendData = [
  { label: "Jan", value: 12 },
  { label: "Fév", value: 18 },
  { label: "Mars", value: 21 },
  { label: "Avr", value: 17 },
];

<LineChartLib
  title="Évolution"
  subtitle="Série simple, palette par défaut"
  data={trendData}
/>`;

const CODE_LINE_CHART_COLOR = `<LineChartLib
  title="Évolution de la région Est"
  subtitle="Série simple, couleur imposée"
  color="var(--lana-chart-3)"
  data={trendData}
/>`;

const CODE_LINE_CHART_MULTI_DEFAULT = `const lineComparison = [
  { label: "Jan", online: 12, store: 18 },
  { label: "Fév", online: 15, store: 16 },
  { label: "Mars", online: 19, store: 14 },
  { label: "Avr", online: 17, store: 13 },
];

<LineChartLib
  title="Évolution comparée"
  subtitle="Multi-séries, palette par défaut"
  data={lineComparison}
  series={[
    { dataKey: "online", label: "En ligne" },
    { dataKey: "store", label: "En magasin" },
  ]}
/>`;

const CODE_LINE_CHART_MULTI_COLOR_BY_LABEL = `const lineRegions = [
  { label: "Jan", nord: 12, sud: 18, est: 9 },
  { label: "Fév", nord: 15, sud: 16, est: 11 },
  { label: "Mars", nord: 19, sud: 14, est: 13 },
  { label: "Avr", nord: 17, sud: 12, est: 15 },
];

<LineChartLib
  title="Évolution des régions"
  subtitle="Multi-séries, une couleur par catégorie"
  colorByLabel={regionColor}
  data={lineRegions}
  series={[
    { dataKey: "nord", label: "Nord" },
    { dataKey: "sud", label: "Sud" },
    { dataKey: "est", label: "Est" },
  ]}
/>`;

const CODE_DASHED_LINE_CHART_DEFAULT = `<DashedLineChartLib
  title="Ventes mensuelles estimées"
  subtitle="Palette par défaut"
  data={trendData}
/>`;

const CODE_DASHED_LINE_CHART_COLOR = `<DashedLineChartLib
  title="Ventes estimées de la région Sud"
  subtitle="Couleur imposée"
  color="var(--lana-chart-2)"
  data={trendData}
/>`;

const CODE_DASHED_LINE_CHART_MULTI_DEFAULT = `const dashedComparison = [
  { label: "Jan", projectionA: 12, projectionB: 18 },
  { label: "Fév", projectionA: 15, projectionB: 16 },
  { label: "Mars", projectionA: 19, projectionB: 14 },
  { label: "Avr", projectionA: 17, projectionB: 13 },
];

<DashedLineChartLib
  title="Projection comparée"
  subtitle="Multi-séries, palette par défaut"
  data={dashedComparison}
  series={[
    { dataKey: "projectionA", label: "Projection A" },
    { dataKey: "projectionB", label: "Projection B" },
  ]}
/>`;

const CODE_DASHED_LINE_CHART_MULTI_COLOR_BY_LABEL = `<DashedLineChartLib
  title="Projection des régions"
  subtitle="Multi-séries, une couleur par catégorie"
  colorByLabel={regionColor}
  data={lineRegions}
  series={[
    { dataKey: "nord", label: "Nord" },
    { dataKey: "sud", label: "Sud" },
    { dataKey: "est", label: "Est" },
  ]}
/>`;

const CODE_STACKED_CHART = `const satisfactionByRegion = [
  { label: "Nord", satisfied: 12, neutral: 30, unsatisfied: 4 },
  { label: "Sud", satisfied: 40, neutral: 8, unsatisfied: 2 },
  { label: "Est", satisfied: 9, neutral: 27, unsatisfied: 6 },
];

// Un segment par série, empilés ; sans color, la palette s'applique dans l'ordre.
<StackedBarChartLib
  title="Satisfaction par région"
  subtitle="Satisfaits / Neutres / Insatisfaits"
  data={satisfactionByRegion}
  series={[
    { dataKey: "satisfied", label: "Satisfaits", color: "var(--lana-ui-success)" },
    { dataKey: "neutral", label: "Neutres", color: "var(--lana-ui-warning)" },
    { dataKey: "unsatisfied", label: "Insatisfaits", color: "var(--lana-ui-danger)" },
  ]}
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
  subtitle="Palette par défaut"
  xLabel="Axe X"
  yLabel="Axe Y"
  series={genericScatterSeries}
/>`;

const CODE_SCATTER_CHART_SEUILS = `// Une rangée par catégorie : y = rang + petit décalage ; graduations nommées.
<ScatterChartLib
  title="Objectif atteint par trimestre"
  xMin={40}
  xMax={100}
  xSuffix="%"
  yTicks={[{ value: 0, label: "T1" }, { value: 1, label: "T2" }]}
  markerSize={4}
  referenceLines={[{ x: 50, label: "½" }, { x: 200 / 3, label: "2/3" }]}
  series={[
    { id: "sous", label: "Sous le seuil", color: "var(--lana-ui-danger)",
      data: [{ id: "s-1", x: 48, y: 0.1, label: "Magasin A · 48 %" }] },
    // ...
  ]}
/>`;

const CODE_SCATTER_CHART_DEUX_AXES = `// Seuils sur les deux axes : repère vertical { x }, horizontal { y }.
<ScatterChartLib
  title="Objectif annuel et objectif mensuel"
  xMin={0} xMax={100} xSuffix="%"
  yMin={0} yMax={100} ySuffix="%"
  referenceLines={[{ x: 200 / 3, label: "2/3" }, { y: 200 / 3, label: "2/3" }]}
  series={parSeuil}
  // Sélecteur « Couleur » : mêmes points, autres séries.
  colorings={[
    { id: "seuil", label: "Seuil", series: parSeuil },
    { id: "region", label: "Région", series: parRegion },
  ]}
/>`;

const deuxAxesScatterSeries = [
    {
        id: "sans",
        label: "Au-dessus des 2/3 sur les deux axes",
        color: "var(--lana-ui-success)",
        data: [{ id: "d-1", x: 95, y: 78, label: "Magasin A" }, { id: "d-2", x: 88, y: 70, label: "Magasin B" }],
    },
    {
        id: "simule",
        label: "Sous les 2/3 en ordonnée seulement",
        color: "var(--lana-ui-danger)",
        data: [
            { id: "d-3", x: 92, y: 31, label: "Magasin C" },
            { id: "d-4", x: 80, y: 18, label: "Magasin D" },
            { id: "d-5", x: 70, y: 45, label: "Magasin E" },
        ],
    },
];

const deuxAxesParRegion = [
    { id: "nord", label: "Nord", color: "var(--lana-chart-1)", data: [{ id: "d-1", x: 95, y: 78, label: "Magasin A" }, { id: "d-3", x: 92, y: 31, label: "Magasin C" }] },
    { id: "sud", label: "Sud", color: "var(--lana-chart-2)", data: [{ id: "d-2", x: 88, y: 70, label: "Magasin B" }, { id: "d-4", x: 80, y: 18, label: "Magasin D" }, { id: "d-5", x: 70, y: 45, label: "Magasin E" }] },
];

const CODE_SCATTER_CHART_COLOR_BY_LABEL = `const storeSeries = [
  {
    id: "nord",
    label: "Nord",
    data: [
      { id: "n-1", x: 128, y: 91 },
      { id: "n-2", x: 154, y: 83 },
      { id: "n-3", x: 98, y: 89 },
    ],
  },
  {
    id: "sud",
    label: "Sud",
    data: [
      { id: "s-1", x: 77, y: 95 },
      { id: "s-2", x: 66, y: 93 },
      { id: "s-3", x: 12, y: 97 },
    ],
  },
  // ...
];

<ScatterChartLib
  title="Performance des magasins"
  subtitle="Commandes vs satisfaction"
  colorByLabel={regionColor}
  xLabel="Commandes"
  yLabel="Satisfaction (%)"
  series={storeSeries}
/>`;

const CODE_RADAR_CHART_DEFAULT = `<RadarChartLib
  title="Profil de compétences"
  subtitle="Un axe par dimension, 0 au centre, 100 au bord"
  axes={["Vitesse", "Précision", "Endurance", "Technique", "Esprit d'équipe"]}
  series={[
    { id: "a", label: "Profil A", data: [82, 40, 65, 20, 55] },
    { id: "b", label: "Profil B", data: [60, 85, 30, 70, 45] },
  ]}
/>`;

const CODE_RADAR_CHART_COLOR_BY_LABEL = `// N catégories = N axes ; une série par catégorie, sélectionnable par puces.
<RadarChartLib
  title="Similarité entre régions"
  colorByLabel={regionColor}
  valueSuffix="%"
  selectable
  defaultSelected={["Est"]}
  maxSelected={3}
  coloredAxes // libellés d'axes dans la couleur de chaque catégorie
  axes={["Nord", "Sud", "Est", "Ouest", "Centre", "Outre"]}
  series={[
    { id: "Est", label: "Est", data: [78, 88, 100, 55, 40, 30] },
    // ...une série par région
  ]}
/>`;

const radarAxesRegions = ["Nord", "Sud", "Est", "Ouest", "Centre", "Outre"];
const radarSeriesRegions = [
    { id: "Nord", label: "Nord", data: [100, 85, 78, 30, 22, 25] },
    { id: "Sud", label: "Sud", data: [85, 100, 88, 42, 30, 24] },
    { id: "Est", label: "Est", data: [78, 88, 100, 55, 40, 30] },
    { id: "Ouest", label: "Ouest", data: [30, 42, 55, 100, 82, 48] },
    { id: "Centre", label: "Centre", data: [22, 30, 40, 82, 100, 62] },
    { id: "Outre", label: "Outre", data: [25, 24, 30, 48, 62, 100] },
];

const salesByRegion = [
    { label: "Nord", value: 72 },
    { label: "Sud", value: 88 },
    { label: "Est", value: 96 },
    { label: "Ouest", value: 41 },
    { label: "Centre", value: 41 },
    { label: "Outre", value: 41 },
];

const monthlySales = [
    { label: "Jan", value: 12 },
    { label: "Fév", value: 18 },
    { label: "Mars", value: 21 },
    { label: "Avr", value: 17 },
];

const monthlyComparison = [
    { label: "Jan", online: 12, store: 18 },
    { label: "Fév", online: 15, store: 16 },
    { label: "Mars", online: 19, store: 14 },
];

const monthlyByRegion = [
    { label: "Jan", nord: 12, sud: 18, est: 9 },
    { label: "Fév", nord: 15, sud: 16, est: 11 },
    { label: "Mars", nord: 19, sud: 14, est: 13 },
];

const regionSeries = [
    { dataKey: "nord", label: "Nord" },
    { dataKey: "sud", label: "Sud" },
    { dataKey: "est", label: "Est" },
];

const channelData = [
    { label: "En ligne", value: 421 },
    { label: "En magasin", value: 156 },
    { label: "Par téléphone", value: 23 },
];

const statusData = [
    { id: "done", label: "Terminées", value: 421 },
    { id: "pending", label: "En attente", value: 156 },
];

const storesByRegion = [
    { id: "nord", label: "Nord", value: 122 },
    { id: "sud", label: "Sud", value: 91 },
    { id: "est", label: "Est", value: 71 },
    { id: "ouest", label: "Ouest", value: 69, color: "var(--lana-chart-8)" },
];

const trendData = [
    { label: "Jan", value: 12 },
    { label: "Fév", value: 18 },
    { label: "Mars", value: 21 },
    { label: "Avr", value: 17 },
];

const lineComparison = [
    { label: "Jan", online: 12, store: 18 },
    { label: "Fév", online: 15, store: 16 },
    { label: "Mars", online: 19, store: 14 },
    { label: "Avr", online: 17, store: 13 },
];

const lineRegions = [
    { label: "Jan", nord: 12, sud: 18, est: 9 },
    { label: "Fév", nord: 15, sud: 16, est: 11 },
    { label: "Mars", nord: 19, sud: 14, est: 13 },
    { label: "Avr", nord: 17, sud: 12, est: 15 },
];

const dashedComparison = [
    { label: "Jan", projectionA: 12, projectionB: 18 },
    { label: "Fév", projectionA: 15, projectionB: 16 },
    { label: "Mars", projectionA: 19, projectionB: 14 },
    { label: "Avr", projectionA: 17, projectionB: 13 },
];

const satisfactionByRegion = [
    { label: "Nord", satisfied: 12, neutral: 30, unsatisfied: 4 },
    { label: "Sud", satisfied: 40, neutral: 8, unsatisfied: 2 },
    { label: "Est", satisfied: 9, neutral: 27, unsatisfied: 6 },
];

const satisfactionSeries = [
    { dataKey: "satisfied", label: "Satisfaits", color: "var(--lana-ui-success)" },
    { dataKey: "neutral", label: "Neutres", color: "var(--lana-ui-warning)" },
    { dataKey: "unsatisfied", label: "Insatisfaits", color: "var(--lana-ui-danger)" },
];

/** Nuage « en bandes » : une rangée par catégorie (y entier + petit décalage), couleur d'état, info-bulle nommée. */
const seuilsScatterSeries = [
    {
        id: "sous",
        label: "Sous le seuil",
        color: "var(--lana-ui-danger)",
        data: [
            { id: "s-1", x: 48, y: 0.1, label: "Magasin A · 48 %" },
            { id: "s-2", x: 61, y: 0.9, label: "Magasin B · 61 %" },
        ],
    },
    {
        id: "juste",
        label: "Juste au-dessus",
        color: "var(--lana-ui-warning)",
        data: [
            { id: "j-1", x: 67, y: -0.2, label: "Magasin C · 67 %" },
            { id: "j-2", x: 70, y: 1.15, label: "Magasin D · 70 %" },
        ],
    },
    {
        id: "large",
        label: "Marge confortable",
        color: "var(--lana-ui-success)",
        data: [
            { id: "l-1", x: 82, y: 0.2, label: "Magasin E · 82 %" },
            { id: "l-2", x: 95, y: -0.1, label: "Magasin F · 95 %" },
            { id: "l-3", x: 88, y: 1, label: "Magasin G · 88 %" },
            { id: "l-4", x: 100, y: 0.85, label: "Magasin H · 100 %" },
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

const storeSeries = [
    {
        id: "nord",
        label: "Nord",
        data: [
            { id: "n-1", x: 128, y: 91 },
            { id: "n-2", x: 154, y: 83 },
            { id: "n-3", x: 98, y: 89 },
        ],
    },
    {
        id: "sud",
        label: "Sud",
        data: [
            { id: "s-1", x: 77, y: 95 },
            { id: "s-2", x: 66, y: 93 },
            { id: "s-3", x: 12, y: 97 },
            { id: "s-4", x: 15, y: 100 },
            { id: "s-5", x: 45, y: 29 },
        ],
    },
    {
        id: "est",
        label: "Est",
        data: [
            { id: "e-1", x: 42, y: 88 },
            { id: "e-2", x: 185, y: 64 },
            { id: "e-3", x: 21, y: 72 },
        ],
    },
];

export const getChartSection = () => [
    {
        title: "Bar chart · simple · default",
        code: CODE_BAR_CHART_DEFAULT,
        component: (
            <BarChartLib
                title="Ventes mensuelles"
                subtitle="Série simple, palette par défaut"
                data={monthlySales}
            />
        ),
    },
    {
        title: "Bar chart · simple · colorByLabel",
        code: CODE_BAR_CHART_COLOR_BY_LABEL,
        component: (
            <BarChartLib
                title="Ventes par région"
                subtitle="Une couleur par catégorie"
                colorByLabel={regionColor}
                data={salesByRegion}
            />
        ),
    },
    {
        title: "Bar chart · multi-series · default",
        code: CODE_BAR_CHART_MULTI_DEFAULT,
        component: (
            <BarChartLib
                title="Comparaison mensuelle"
                subtitle="Multi-séries, palette par défaut"
                data={monthlyComparison}
                series={[
                    { dataKey: "online", label: "En ligne" },
                    { dataKey: "store", label: "En magasin" },
                ]}
            />
        ),
    },
    {
        title: "Bar chart · multi-series · colorByLabel",
        code: CODE_BAR_CHART_MULTI_COLOR_BY_LABEL,
        component: (
            <BarChartLib
                title="Ventes mensuelles par région"
                subtitle="Une couleur par série"
                colorByLabel={regionColor}
                data={monthlyByRegion}
                series={regionSeries}
            />
        ),
    },
    {
        title: "Pie chart · default",
        code: CODE_PIE_CHART_DEFAULT,
        component: (
            <PieChartLib
                title="Canaux de vente"
                subtitle="Palette par défaut"
                data={channelData}
            />
        ),
    },
    {
        title: "Pie chart · colorByLabel",
        code: CODE_PIE_CHART_COLOR_BY_LABEL,
        component: (
            <PieChartLib
                title="Répartition"
                subtitle="Ventes par région"
                colorByLabel={regionColor}
                data={salesByRegion}
            />
        ),
    },
    {
        title: "Donut chart · default",
        code: CODE_DONUT_CHART_DEFAULT,
        component: (
            <DonutChartLib
                title="Commandes"
                data={statusData}
            />
        ),
    },
    {
        title: "Donut chart · colorByLabel · couleur explicite",
        code: CODE_DONUT_CHART_COLOR_BY_LABEL,
        component: (
            <DonutChartLib
                title="Magasins par région"
                subtitle="Couleur explicite prioritaire"
                colorByLabel={regionColor}
                data={storesByRegion}
            />
        ),
    },
    {
        title: "Line chart · simple · default",
        code: CODE_LINE_CHART_DEFAULT,
        component: (
            <LineChartLib
                title="Évolution"
                subtitle="Série simple, palette par défaut"
                data={trendData}
            />
        ),
    },
    {
        title: "Line chart · simple · color",
        code: CODE_LINE_CHART_COLOR,
        component: (
            <LineChartLib
                title="Évolution de la région Est"
                subtitle="Série simple, couleur imposée"
                color="var(--lana-chart-3)"
                data={trendData}
            />
        ),
    },
    {
        title: "Line chart · multi-series · default",
        code: CODE_LINE_CHART_MULTI_DEFAULT,
        component: (
            <LineChartLib
                title="Évolution comparée"
                subtitle="Multi-séries, palette par défaut"
                data={lineComparison}
                series={[
                    { dataKey: "online", label: "En ligne" },
                    { dataKey: "store", label: "En magasin" },
                ]}
            />
        ),
    },
    {
        title: "Line chart · multi-series · colorByLabel",
        code: CODE_LINE_CHART_MULTI_COLOR_BY_LABEL,
        component: (
            <LineChartLib
                title="Évolution des régions"
                subtitle="Multi-séries, une couleur par catégorie"
                colorByLabel={regionColor}
                data={lineRegions}
                series={regionSeries}
            />
        ),
    },
    {
        title: "Stacked bar chart",
        code: CODE_STACKED_CHART,
        component: (
            <StackedBarChartLib
                title="Satisfaction par région"
                subtitle="Satisfaits / Neutres / Insatisfaits"
                data={satisfactionByRegion}
                series={satisfactionSeries}
            />
        ),
    },
    {
        title: "Dashed line chart · default",
        code: CODE_DASHED_LINE_CHART_DEFAULT,
        component: (
            <DashedLineChartLib
                title="Ventes mensuelles estimées"
                subtitle="Palette par défaut"
                data={trendData}
            />
        ),
    },
    {
        title: "Dashed line chart · color",
        code: CODE_DASHED_LINE_CHART_COLOR,
        component: (
            <DashedLineChartLib
                title="Ventes estimées de la région Sud"
                subtitle="Couleur imposée"
                color="var(--lana-chart-2)"
                data={trendData}
            />
        ),
    },
    {
        title: "Dashed line chart · multi-series · default",
        code: CODE_DASHED_LINE_CHART_MULTI_DEFAULT,
        component: (
            <DashedLineChartLib
                title="Projection comparée"
                subtitle="Multi-séries, palette par défaut"
                data={dashedComparison}
                series={[
                    { dataKey: "projectionA", label: "Projection A" },
                    { dataKey: "projectionB", label: "Projection B" },
                ]}
            />
        ),
    },
    {
        title: "Dashed line chart · multi-series · colorByLabel",
        code: CODE_DASHED_LINE_CHART_MULTI_COLOR_BY_LABEL,
        component: (
            <DashedLineChartLib
                title="Projection des régions"
                subtitle="Multi-séries, une couleur par catégorie"
                colorByLabel={regionColor}
                data={lineRegions}
                series={regionSeries}
            />
        ),
    },
    {
        title: "Scatter chart · default",
        code: CODE_SCATTER_CHART_DEFAULT,
        component: (
            <ScatterChartLib
                title="Nuage de points"
                subtitle="Palette par défaut"
                xLabel="Axe X"
                yLabel="Axe Y"
                series={genericScatterSeries}
            />
        ),
    },
    {
        title: "Scatter chart · colorByLabel",
        code: CODE_SCATTER_CHART_COLOR_BY_LABEL,
        component: (
            <ScatterChartLib
                title="Performance des magasins"
                subtitle="Commandes vs satisfaction"
                colorByLabel={regionColor}
                xLabel="Commandes"
                yLabel="Satisfaction (%)"
                series={storeSeries}
            />
        ),
    },
    {
        title: "Scatter chart · rangées et seuils",
        code: CODE_SCATTER_CHART_SEUILS,
        component: (
            <ScatterChartLib
                title="Objectif atteint par trimestre"
                subtitle="Un point par magasin ; seuils en pointillés"
                xLabel="Objectif atteint"
                xMin={40}
                xMax={100}
                xSuffix="%"
                yTicks={[{ value: 0, label: "T1" }, { value: 1, label: "T2" }]}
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
                title="Objectif annuel et objectif mensuel"
                subtitle="Repères verticaux et horizontaux, unité sur les deux axes"
                xLabel="Objectif annuel"
                yLabel="Objectif mensuel"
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
                    { id: "region", label: "Région", series: deuxAxesParRegion },
                ]}
            />
        ),
    },
    {
        title: "Radar chart · default",
        code: CODE_RADAR_CHART_DEFAULT,
        component: (
            <RadarChartLib
                title="Profil de compétences"
                subtitle="Un axe par dimension, 0 au centre, 100 au bord"
                axes={["Vitesse", "Précision", "Endurance", "Technique", "Esprit d'équipe"]}
                series={[
                    { id: "a", label: "Profil A", data: [82, 40, 65, 20, 55] },
                    { id: "b", label: "Profil B", data: [60, 85, 30, 70, 45] },
                ]}
            />
        ),
    },
    {
        title: "Radar chart · colorByLabel · sélectionnable",
        code: CODE_RADAR_CHART_COLOR_BY_LABEL,
        component: (
            <RadarChartLib
                title="Similarité entre régions"
                subtitle="Cliquez sur une région pour l'afficher (3 au plus)"
                colorByLabel={regionColor}
                valueSuffix="%"
                selectable
                defaultSelected={["Est"]}
                maxSelected={3}
                coloredAxes
                axes={radarAxesRegions}
                series={radarSeriesRegions}
            />
        ),
    },
    {
        title: "Chargement à la demande · LazyBarChartLib",
        code: CODE_LAZY_CHART,
        component: (
            <LazyBarChartLib title="Ventes par mois" subtitle="Code du graphique chargé à son premier affichage" data={monthlySales} />
        ),
    },
    {
        title: "Cadre de chargement · ChartLoadingFrame",
        code: CODE_CHART_LOADING_FRAME,
        component: <ChartLoadingFrame title="Ventes par mois" subtitle="En attente des données" />,
    },
];
