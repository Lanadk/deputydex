import {ChartColorVariant} from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import type {
    ScatterAxisTick,
    ScatterColoring,
    ScatterPoint,
    ScatterReferenceLine,
} from "@/app/(ui)/component-library/molecules/chart/point-chart/scatter-chart-lib";
import type { RadarSeriesLib } from "@/app/(ui)/component-library/molecules/chart/radar-chart/radar-chart-lib";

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
    xSuffix?: string;
    yMin?: number;
    yMax?: number;
    ySuffix?: string;
    yTicks?: ScatterAxisTick[];
    colorings?: ScatterColoring[];
    height?: number;
};

/** Repère vertical d'une courbe (voir LineChartLib.markers) : `at` = un libellé de l'axe des x. */
export type ChartMarker = { at: string; label: string };

/** Données d'un radar (voir RadarChartLib) : N axes, une valeur par axe et par série. */
export type RadarData = {
    axes: string[];
    series: RadarSeriesLib[];
    max?: number;
    valueSuffix?: string;
    /** Présent = séries sélectionnables par puces, celles-ci cochées au départ. */
    defaultSelected?: string[];
    maxSelected?: number;
    selectLabel?: string;
    height?: number;
    /** Libellés d'axes dans la couleur de leur série / groupe. */
    coloredAxes?: boolean;
    /** Angle du premier axe en degrés, dans le sens horaire depuis le haut. */
    startAngle?: number;
};

export type ChartDataWrapper =
    | { data: SimpleDatum[]; markers?: ChartMarker[] }
    | { data: MultiDatum[]; series: SeriesConfig[]; markers?: ChartMarker[] }
    | { data: SimpleDatum[]; groupLabel?: string; markers?: ChartMarker[] }
    | ({ series: ScatterSeries[] } & ScatterOptions)
    | RadarData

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
    | ChartConfigBase & { displayType: 'radar'; variant?: ChartColorVariant }