"use client";

import React, { lazy, Suspense } from "react";
import { ChartContainerLib } from "@/app/(ui)/component-library/molecules/chart/wrapper/chart-container-lib";
import type { BarChartLib as BarChart } from "@/app/(ui)/component-library/molecules/chart/bar-chart/bar-chart-lib";
import type { StackedBarChartLib as StackedBarChart } from "@/app/(ui)/component-library/molecules/chart/bar-chart/stacked-bar-chart-lib";
import type { LineChartLib as LineChart } from "@/app/(ui)/component-library/molecules/chart/line-chart/line-chart-lib";
import type { DashedLineChartLib as DashedLineChart } from "@/app/(ui)/component-library/molecules/chart/line-chart/dashed-line-chart-lib";
import type { PieChartLib as PieChart } from "@/app/(ui)/component-library/molecules/chart/pie-chart/pie-chart-lib";
import type { DonutChartLib as DonutChart } from "@/app/(ui)/component-library/molecules/chart/pie-chart/donut-chart-lib";
import type { ScatterChartLib as ScatterChart } from "@/app/(ui)/component-library/molecules/chart/point-chart/scatter-chart-lib";
import type { RadarChartLib as RadarChart } from "@/app/(ui)/component-library/molecules/chart/radar-chart/radar-chart-lib";

type ChartFrameProps = { title?: string; subtitle?: string; height?: number };

/** Hauteurs par défaut des graphiques, pour réserver leur place avant que leur code soit chargé. */
export const CHART_DEFAULT_HEIGHT = 320;
export const SCATTER_DEFAULT_HEIGHT = 360;
export const RADAR_DEFAULT_HEIGHT = 420;

/** Cadre d'un graphique en chargement, sans le code de @mui/x-charts. */
export function ChartLoadingFrame({ title, subtitle, height = CHART_DEFAULT_HEIGHT }: ChartFrameProps) {
    return <ChartContainerLib title={title} subtitle={subtitle} height={height} loading>{null}</ChartContainerLib>;
}

type LazyChart<P> = React.FC<P> & { preload: () => Promise<unknown> };

/**
 * Graphique dont le code (@mui/x-charts, d3…) n'est téléchargé qu'à son premier affichage,
 * ou plus tôt avec `preload()`. Même API que le composant chargé.
 */
function lazyChart<P extends ChartFrameProps>(load: () => Promise<React.ComponentType<P>>, defaultHeight: number): LazyChart<P> {
    const Chart = lazy(async () => ({ default: await load() }));
    const LazyChartLib = ((props: P) => (
        <Suspense fallback={<ChartLoadingFrame title={props.title} subtitle={props.subtitle} height={props.height ?? defaultHeight} />}>
            <Chart {...(props as any)} />
        </Suspense>
    )) as LazyChart<P>;
    LazyChartLib.preload = load;
    return LazyChartLib;
}

const chartModules = {
    bar: () => import("@/app/(ui)/component-library/molecules/chart/bar-chart/bar-chart-lib"),
    stackedBar: () => import("@/app/(ui)/component-library/molecules/chart/bar-chart/stacked-bar-chart-lib"),
    line: () => import("@/app/(ui)/component-library/molecules/chart/line-chart/line-chart-lib"),
    dashedLine: () => import("@/app/(ui)/component-library/molecules/chart/line-chart/dashed-line-chart-lib"),
    pie: () => import("@/app/(ui)/component-library/molecules/chart/pie-chart/pie-chart-lib"),
    donut: () => import("@/app/(ui)/component-library/molecules/chart/pie-chart/donut-chart-lib"),
    scatter: () => import("@/app/(ui)/component-library/molecules/chart/point-chart/scatter-chart-lib"),
    radar: () => import("@/app/(ui)/component-library/molecules/chart/radar-chart/radar-chart-lib"),
};

export const LazyBarChartLib = lazyChart<React.ComponentProps<typeof BarChart>>(() => chartModules.bar().then((m) => m.BarChartLib), CHART_DEFAULT_HEIGHT);
export const LazyStackedBarChartLib = lazyChart<React.ComponentProps<typeof StackedBarChart>>(() => chartModules.stackedBar().then((m) => m.StackedBarChartLib), CHART_DEFAULT_HEIGHT);
export const LazyLineChartLib = lazyChart<React.ComponentProps<typeof LineChart>>(() => chartModules.line().then((m) => m.LineChartLib), CHART_DEFAULT_HEIGHT);
export const LazyDashedLineChartLib = lazyChart<React.ComponentProps<typeof DashedLineChart>>(() => chartModules.dashedLine().then((m) => m.DashedLineChartLib), CHART_DEFAULT_HEIGHT);
export const LazyPieChartLib = lazyChart<React.ComponentProps<typeof PieChart>>(() => chartModules.pie().then((m) => m.PieChartLib), CHART_DEFAULT_HEIGHT);
export const LazyDonutChartLib = lazyChart<React.ComponentProps<typeof DonutChart>>(() => chartModules.donut().then((m) => m.DonutChartLib), CHART_DEFAULT_HEIGHT);
export const LazyScatterChartLib = lazyChart<React.ComponentProps<typeof ScatterChart>>(() => chartModules.scatter().then((m) => m.ScatterChartLib), SCATTER_DEFAULT_HEIGHT);
export const LazyRadarChartLib = lazyChart<React.ComponentProps<typeof RadarChart>>(() => chartModules.radar().then((m) => m.RadarChartLib), RADAR_DEFAULT_HEIGHT);
