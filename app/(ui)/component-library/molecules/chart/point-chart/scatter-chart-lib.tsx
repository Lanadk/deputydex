"use client";

import React from "react";
import { ScatterChart } from "@mui/x-charts/ScatterChart";
import { ChartsReferenceLine } from "@mui/x-charts/ChartsReferenceLine";
import type { ScatterValueType } from "@mui/x-charts/models";
import { ChartContainerLib } from "@/app/(ui)/component-library/molecules/chart/wrapper/chart-container-lib";
import {
    isParliamentGroupVariant,
    mapSeriesToGroupColors,
} from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import {
    axisTextColor,
    cartesianChartSx,
} from "@/app/(ui)/theme/charts/chart.config";
import {defaultChartColors} from "@/app/(ui)/theme/charts/chart-default-theme";

export type ScatterPoint = {
    id: string | number;
    x: number;
    y: number;
    z?: number;
    /** Texte de l'info-bulle du point (sinon « (x, y) »). */
    label?: string;
};

export type ScatterSeriesLib = {
    id: string;
    label: string;
    data: ScatterPoint[];
    /** Couleur imposée (ex. `var(--ui-danger)`) ; sinon la palette du variant. */
    color?: string;
};

/** Ligne de repère (un seuil) : verticale avec `x`, horizontale avec `y` ; libellé en haut ou à gauche. */
export type ScatterReferenceLine = { x: number; label: string } | { y: number; label: string };

/** Graduation nommée de l'axe vertical (ex. une rangée par catégorie, nuage « en bandes »). */
export type ScatterAxisTick = { value: number; label: string };

type ScatterChartLibProps = {
    series: ScatterSeriesLib[];
    title?: string;
    subtitle?: string;
    xLabel?: string;
    yLabel?: string;
    height?: number;
    loading?: boolean;
    emptyLabel?: string;
    showLegend?: boolean;
    variant?: "default" | "parliament-group";
    /** Rayon des points, en px (défaut MUI : 4). */
    markerSize?: number;
    referenceLines?: ScatterReferenceLine[];
    xMin?: number;
    xMax?: number;
    /**
     * Unité accolée aux graduations de l'axe horizontal (ex. « % »). Une chaîne,
     * pas une fonction : le composant reste utilisable depuis un composant serveur.
     */
    xSuffix?: string;
    yMin?: number;
    yMax?: number;
    /** Unité accolée aux graduations de l'axe vertical (ignorée avec `yTicks`). */
    ySuffix?: string;
    /** Graduations nommées de l'axe vertical : seules celles-ci sont tracées. */
    yTicks?: ScatterAxisTick[];
};

export const ScatterChartLib: React.FC<ScatterChartLibProps> = ({
                                                                    series,
                                                                    title,
                                                                    subtitle,
                                                                    xLabel,
                                                                    yLabel,
                                                                    height = 360,
                                                                    loading = false,
                                                                    emptyLabel = "Aucune donnée",
                                                                    showLegend = true,
                                                                    variant = "default",
                                                                    markerSize,
                                                                    referenceLines = [],
                                                                    xMin,
                                                                    xMax,
                                                                    xSuffix,
                                                                    yMin,
                                                                    yMax,
                                                                    ySuffix,
                                                                    yTicks,
                                                                }) => {
    const empty = series.length === 0 || series.every((s) => s.data.length === 0);

    const seriesWithColors = (isParliamentGroupVariant(variant) ? mapSeriesToGroupColors(series) : series).map((s) => {
        const labels = new Map(s.data.filter((p) => p.label).map((p) => [p.id, p.label as string]));
        return {
            ...s,
            ...(markerSize ? { markerSize } : {}),
            ...(labels.size > 0
                ? { valueFormatter: (v: ScatterValueType | null) => (v ? (v.id != null ? labels.get(v.id) : undefined) ?? `(${v.x}, ${v.y})` : "") }
                : {}),
        };
    });
    const nomsY = yTicks ? new Map(yTicks.map((t) => [t.value, t.label])) : null;
    const graduation = (suffixe: string) => (v: number) => `${v.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} ${suffixe}`;

    return (
        <ChartContainerLib
            title={title}
            subtitle={subtitle}
            loading={loading}
            empty={empty}
            emptyLabel={emptyLabel}
            height={height}
        >
            <ScatterChart
                height={height}
                colors={variant === "default" ? defaultChartColors : undefined}
                xAxis={[
                    {
                        label: xLabel,
                        min: xMin,
                        max: xMax,
                        ...(xSuffix ? { valueFormatter: graduation(xSuffix) } : {}),
                        // MUI ajoute 20px à la hauteur par défaut (25px) quand
                        // un `label` est fourni, soit 45px pour DEUX lignes de
                        // texte (ticks + libellé d'unité) — trop juste combiné
                        // au conteneur à overflow: hidden, le libellé d'unité
                        // (ex: "Amendements déposés") se faisait couper.
                        height: xLabel ? 56 : 36,
                        tickLabelStyle: {
                            fill: axisTextColor,
                            color: axisTextColor,
                            fontSize: 12,
                        },
                        labelStyle: {
                            fill: axisTextColor,
                            color: axisTextColor,
                        },
                    },
                ]}
                yAxis={[
                    {
                        label: yLabel,
                        min: yMin,
                        max: yMax,
                        ...(ySuffix && !yTicks ? { valueFormatter: graduation(ySuffix) } : {}),
                        ...(yTicks && nomsY
                            ? {
                                min: Math.min(...yTicks.map((t) => t.value)) - 0.5,
                                max: Math.max(...yTicks.map((t) => t.value)) + 0.5,
                                tickInterval: yTicks.map((t) => t.value),
                                valueFormatter: (v: number) => nomsY.get(v) ?? "",
                                disableTicks: true,
                            }
                            : {}),
                        // Même logique que xAxis, en largeur : 45px/65px par
                        // défaut (label ou non) pour loger ticks + libellé
                        // d'unité pivoté verticalement.
                        width: yLabel ? 80 : yTicks ? 90 : 55,
                        tickLabelStyle: {
                            fill: axisTextColor,
                            color: axisTextColor,
                            fontSize: 12,
                        },
                        labelStyle: {
                            fill: axisTextColor,
                            color: axisTextColor,
                        },
                    },
                ]}
                series={seriesWithColors}
                hideLegend={!showLegend}
                sx={cartesianChartSx}
            >
                {referenceLines.map((r) => (
                    <ChartsReferenceLine
                        key={"x" in r ? `x${r.x}-${r.label}` : `y${r.y}-${r.label}`}
                        {...("x" in r ? { x: r.x } : { y: r.y })}
                        label={r.label}
                        labelAlign="start"
                        lineStyle={{ stroke: axisTextColor, strokeDasharray: "4 4" }}
                        labelStyle={{ fill: axisTextColor, fontSize: 12 }}
                    />
                ))}
            </ScatterChart>
        </ChartContainerLib>
    );
};
