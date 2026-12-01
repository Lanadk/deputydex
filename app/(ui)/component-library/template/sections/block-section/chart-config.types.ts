import {ChartColorVariant} from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import {
    ScatterAxisTick,
    ScatterPoint,
    ScatterReferenceLine,
} from "@/app/(ui)/component-library/molecules/chart/point-chart/scatter-chart-lib";

export type SimpleDatum = { label: string; value: number };
export type MultiDatum = { label: string; [key: string]: string | number | null | undefined };
export type SeriesConfig = { dataKey: string; label: string; stack?: string };
export type ScatterSeries = { id: string; label: string; data: ScatterPoint[]; color?: string };

/** Options d'affichage d'un nuage de points (voir ScatterChartLib). */
export type ScatterOptions = {
    xLabel?: string;
    yLabel?: string;
    markerSize?: number;
    referenceLines?: ScatterReferenceLine[];
    xMin?: number;
    xMax?: number;
    xFormat?: (value: number) => string;
    yTicks?: ScatterAxisTick[];
    height?: number;
};

/** Repère vertical d'une courbe (voir LineChartLib.markers) : `at` = un libellé de l'axe des x. */
export type ChartMarker = { at: string; label: string };

export type ChartDataWrapper =
    | { data: SimpleDatum[]; markers?: ChartMarker[] }
    | { data: MultiDatum[]; series: SeriesConfig[]; markers?: ChartMarker[] }
    | { data: SimpleDatum[]; groupLabel?: string; markers?: ChartMarker[] }
    | ({ series: ScatterSeries[] } & ScatterOptions)

type ChartConfigBase = {
    id: string;
    title: string;
    subtitle?: string;
    theme: string;
};

export type ChartConfig =
    | ChartConfigBase & { displayType: 'bar' | 'pie' | 'donut'; variant?: ChartColorVariant }
    | ChartConfigBase & {
    displayType: 'bar-multi' | 'stacked-bar' | 'line-multi' | 'line-dashed-multi';
    variant?: ChartColorVariant
}
    | ChartConfigBase & { displayType: 'line' | 'line-dashed'; variant?: ChartColorVariant }
    | ChartConfigBase & { displayType: 'scatter' }