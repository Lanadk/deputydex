"use client";

import React from "react";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { LineChart } from "@mui/x-charts/LineChart";
import { ChartsReferenceLine } from "@mui/x-charts/ChartsReferenceLine";
import { ChartContainerLib } from "@/app/(ui)/component-library/molecules/chart/wrapper/chart-container-lib";
import { ChartLegendLib, buildLegendItems } from "@/app/(ui)/component-library/molecules/chart/wrapper/chart-legend-lib";
import {
    axisTextColor,
    cartesianChartSx,
    chartTooltipSlotProps,
} from "@/app/(ui)/component-library/molecules/chart/theme/chart.config";
import {defaultChartColors} from "@/app/(ui)/component-library/molecules/chart/theme/chart-default-theme";
import { useChartValueFormatter } from "@/app/(ui)/component-library/molecules/chart/theme/chart-number-format";
import type {ChartColorByLabel} from "@/app/(ui)/component-library/molecules/chart/theme/chart-colors";

export type LineChartDatum = {
    label: string;
    value: number;
};

export type LineChartDatasetRow = {
    label: string;
    [key: string]: string | number | null | undefined;
};

export type LineChartSeriesConfig = {
    dataKey: string;
    label: string;
    color?: string;
};

type LineChartLibProps = {
    data: LineChartDatum[] | LineChartDatasetRow[];
    title?: string;
    subtitle?: string;
    loading?: boolean;
    height?: number;
    emptyLabel?: string;
    className?: string;
    /** Couleur de la courbe, avec une seule série (sinon la palette). */
    color?: string;
    /** Couleur propre au libellé de chaque série, avec plusieurs séries. */
    colorByLabel?: ChartColorByLabel;
    series?: LineChartSeriesConfig[];
    /**
     * Repères verticaux : `at` = un libellé de l'axe des x (ex: « 2024-07 »),
     * `label` = texte du repère (ex: « Nouvelle version »). Un repère dont
     * `at` n'est pas sur l'axe est ignoré.
     */
    markers?: { at: string; label: string }[];
};

export const LineChartLib: React.FC<LineChartLibProps> = ({
                                                              data,
                                                              title,
                                                              subtitle,
                                                              loading = false,
                                                              height = 320,
                                                              emptyLabel,
                                                              className,
                                                              color,
                                                              colorByLabel,
                                                              series,
                                                              markers = [],
                                                          }) => {
    const labels = useLanaLabels().common;
    const formatValue = useChartValueFormatter();
    const empty = data.length === 0;
    const libellesAxe = new Set(data.map((d) => d.label));
    const reperes = markers.filter((m) => libellesAxe.has(m.at));
    const isMultiSeries = Array.isArray(series) && series.length > 0;

    const resolvedSeries = isMultiSeries
        ? series.map((item) => {
            const seriesColor = item.color ?? colorByLabel?.(item.label);
            return {
                dataKey: item.dataKey,
                label: item.label,
                ...(seriesColor ? { color: seriesColor } : {}),
                valueFormatter: formatValue,
            };
        })
        : [
            {
                data: (data as LineChartDatum[]).map((d) => d.value),
                label: title ?? labels.value,
                valueFormatter: formatValue,
                ...(color ? { color } : {}),
            },
        ];

    return (
        <ChartContainerLib
            title={title}
            subtitle={subtitle}
            loading={loading}
            empty={empty}
            emptyLabel={emptyLabel}
            className={className}
            height={height}
            legend={<ChartLegendLib items={buildLegendItems(resolvedSeries.map((s): { label: string; color?: string } => ({ label: s.label, ...(s.color ? { color: s.color } : {}) })), defaultChartColors)} />}
        >
            <LineChart
                hideLegend
                slotProps={chartTooltipSlotProps}
                height={height}
                dataset={isMultiSeries ? (data as LineChartDatasetRow[]) : undefined}
                colors={defaultChartColors}
                xAxis={[
                    {
                        scaleType: "point",
                        // En multi-séries, `dataKey` (pas `data`) — avec un
                        // `dataset` fourni, MUI a besoin de piocher les
                        // valeurs d'axe dans ce même dataset ; un tableau
                        // `data` calculé à part n'est pas relié aux lignes du
                        // dataset et produit un chart vide (voir BarChartLib,
                        // qui utilise déjà `dataKey` pour son mode dataset).
                        ...(isMultiSeries ? { dataKey: "label" } : { data: data.map((d) => d.label) }),
                        // Voir BarChartLib : hauteur de ticks par défaut fixe
                        // (25px, ne s'adapte pas au texte) + conteneur à
                        // overflow: hidden = texte coupé sans marge de sécurité.
                        height: 36,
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
                        valueFormatter: formatValue,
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
                series={resolvedSeries}
                sx={cartesianChartSx}
            >
                {reperes.map((m) => (
                    <ChartsReferenceLine
                        key={`${m.at}-${m.label}`}
                        x={m.at}
                        label={m.label}
                        labelAlign="start"
                        lineStyle={{ stroke: axisTextColor, strokeDasharray: "4 4" }}
                        labelStyle={{ fill: axisTextColor, fontSize: 11 }}
                    />
                ))}
            </LineChart>
        </ChartContainerLib>
    );
};
