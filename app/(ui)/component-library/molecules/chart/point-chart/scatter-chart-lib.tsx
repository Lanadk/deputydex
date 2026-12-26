"use client";

import React, { useId, useState } from "react";
import { useLanaLabels, useLanaLocale } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { useBreakpoint } from "@/app/(ui)/component-library/_core/hooks/use-breakpoint";
import { ScatterChart } from "@mui/x-charts/ScatterChart";
import { ChartsReferenceLine } from "@mui/x-charts/ChartsReferenceLine";
import type { ScatterValueType } from "@mui/x-charts/models";
import { ChartContainerLib } from "@/app/(ui)/component-library/molecules/chart/wrapper/chart-container-lib";
import {
    axisTextColor,
    cartesianChartSx,
    chartTooltipSlotProps,
} from "@/app/(ui)/component-library/molecules/chart/theme/chart.config";
import {defaultChartColors} from "@/app/(ui)/component-library/molecules/chart/theme/chart-default-theme";
import { useChartValueFormatter } from "@/app/(ui)/component-library/molecules/chart/theme/chart-number-format";
import { type ChartColorByLabel, withLabelColors } from "@/app/(ui)/component-library/molecules/chart/theme/chart-colors";
import { ChartLegendLib, buildLegendItems, toggleLegendSelection } from "@/app/(ui)/component-library/molecules/chart/wrapper/chart-legend-lib";
import { TabsLib } from "@/app/(ui)/component-library/molecules/tabs/tabs-lib";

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
    /** Couleur imposée (ex. `var(--lana-ui-danger)`) ; sinon `colorByLabel`, puis la palette. */
    color?: string;
};

/**
 * Ligne de repère (un seuil) : verticale avec `x`, horizontale avec `y` ; libellé en haut ou à gauche.
 * `shortLabel` remplace `label` sur téléphone, où la place manque.
 */
export type ScatterReferenceLine = ({ x: number } | { y: number }) & { label: string; shortLabel?: string };

/** Un jeu de couleurs proposé au lecteur : les mêmes points, répartis en d'autres séries (ex. par catégorie). */
export type ScatterColoring = { id: string; label: string; series: ScatterSeriesLib[] };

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
    className?: string;
    showLegend?: boolean;
    /** Couleur propre au libellé de chaque série (sinon la palette). */
    colorByLabel?: ChartColorByLabel;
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
    /**
     * Jeux de couleurs au choix du lecteur (sélecteur sous le titre) ; le premier
     * est affiché d'abord. Avec deux jeux ou plus, ils remplacent `series`.
     */
    colorings?: ScatterColoring[];
    /** Locale du formatage des graduations. */
    locale?: string;
};

export const ScatterChartLib: React.FC<ScatterChartLibProps> = ({
                                                                    series,
                                                                    title,
                                                                    subtitle,
                                                                    xLabel,
                                                                    yLabel,
                                                                    height = 360,
                                                                    loading = false,
                                                                    emptyLabel,
                                                                    className,
                                                                    showLegend = true,
                                                                    colorByLabel,
                                                                    markerSize,
                                                                    referenceLines = [],
                                                                    xMin,
                                                                    xMax,
                                                                    xSuffix,
                                                                    yMin,
                                                                    yMax,
                                                                    ySuffix,
                                                                    yTicks,
                                                                    colorings = [],
                                                                    locale,
                                                                }) => {
    const labels = useLanaLabels().chart;
    const contextLocale = useLanaLocale();
    locale ??= contextLocale;
    const formatValue = useChartValueFormatter(locale);
    const phone = useBreakpoint() === "phone";
    const idPrefix = useId();
    const [coloringId, setColoringId] = useState(colorings[0]?.id);
    const choix = colorings.length >= 2;
    const coloring = choix ? colorings.find((c) => c.id === coloringId) ?? colorings[0] : undefined;
    const affichees = coloring?.series ?? series;
    // Séries choisies dans la légende (vide = toutes), propres à chaque jeu de couleurs.
    const [selection, setSelection] = useState<{ coloring?: string; ids: string[] }>({ ids: [] });
    const choisies = selection.coloring === coloring?.id ? selection.ids : [];
    const choisir = (ids: string[]) => setSelection({ coloring: coloring?.id, ids });
    const empty = affichees.length === 0 || affichees.every((s) => s.data.length === 0);

    // Couleur fixée avant tout filtrage : une série masquée ne décale pas celles des autres.
    const seriesWithColors = withLabelColors(affichees, colorByLabel, defaultChartColors).map((s) => {
        const labels = new Map(s.data.filter((p) => p.label).map((p) => [p.id, p.label as string]));
        return {
            ...s,
            ...(markerSize ? { markerSize } : {}),
            valueFormatter: (v: ScatterValueType | null) =>
                v ? (v.id != null ? labels.get(v.id) : undefined) ?? `(${formatValue(v.x as number)} ; ${formatValue(v.y as number)})` : "",
        };
    });
    // MUI plante sur une série sans point (« Unexpected numItems value: 0 ») : séries vides et masquées écartées.
    const seriesDessinees = seriesWithColors.filter((s) => s.data.length > 0 && (choisies.length === 0 || choisies.includes(s.id)));
    const nomsY = yTicks ? new Map(yTicks.map((t) => [t.value, t.label])) : null;
    const graduation = (suffixe?: string) => (v: number) =>
        suffixe ? `${v.toLocaleString(locale, { maximumFractionDigits: 1 })} ${suffixe}` : formatValue(v);

    return (
        <ChartContainerLib
            title={title}
            subtitle={subtitle}
            loading={loading}
            empty={empty}
            emptyLabel={emptyLabel}
            className={className}
            height={height}
            // Légende HTML sous le dessin : celle de MUI s'ajoute à `height` et poussait le titre de l'axe horizontal hors du cadre.
            legend={(
                <>
                    {xLabel && <p className="chart-lib__axis-title">{xLabel}</p>}
                    {showLegend && (
                        <ChartLegendLib
                            items={buildLegendItems(seriesWithColors, defaultChartColors)}
                            {...(affichees.length >= 2
                                ? { selected: choisies, onToggle: (id: string) => choisir(toggleLegendSelection(choisies, id)), onReset: () => choisir([]) }
                                : {})}
                        />
                    )}
                </>
            )}
            toolbar={choix && coloring ? (
                <TabsLib
                    tabs={colorings.map(({ id, label }) => ({ id, label }))}
                    activeId={coloring.id}
                    onChange={setColoringId}
                    ariaLabel={labels.pointColor}
                    idPrefix={idPrefix}
                    variant="segmented"
                />
            ) : undefined}
        >
            <ScatterChart
                height={height}
                margin={{ left: 4, right: 28, top: 16, bottom: 4 }}
                colors={defaultChartColors}
                xAxis={[
                    {
                        // Titre de l'axe rendu en HTML sous le dessin (`axisTitle`) : le texte SVG de MUI ne se replie pas et était coupé sur écran étroit.
                        min: xMin,
                        max: xMax,
                        valueFormatter: graduation(xSuffix),
                        // MUI ajoute 20px à la hauteur par défaut (25px) quand
                        // un `label` est fourni, soit 45px pour DEUX lignes de
                        // texte (ticks + libellé d'unité) — trop juste combiné
                        // au conteneur à overflow: hidden, le libellé d'unité
                        // se faisait couper.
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
                        label: yLabel,
                        min: yMin,
                        max: yMax,
                        valueFormatter: graduation(ySuffix),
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
                        // d'unité pivoté verticalement. Avec des graduations
                        // nommées, juste la place d'un libellé court : le reste va au dessin.
                        width: yLabel ? 80 : yTicks ? 28 : 55,
                        tickLabelStyle: {
                            fill: axisTextColor,
                            color: axisTextColor,
                            fontSize: 12,
                            // Libellés de rangée couchés le long de l'axe : ils ne prennent qu'une ligne de large.
                            ...(yTicks ? { angle: -90, textAnchor: "middle" } : {}),
                        },
                        labelStyle: {
                            fill: axisTextColor,
                            color: axisTextColor,
                        },
                    },
                ]}
                series={seriesDessinees}
                hideLegend
                slotProps={chartTooltipSlotProps}
                sx={cartesianChartSx}
            >
                {referenceLines.map((r) => (
                    <ChartsReferenceLine
                        key={"x" in r ? `x${r.x}-${r.label}` : `y${r.y}-${r.label}`}
                        {...("x" in r ? { x: r.x } : { y: r.y })}
                        label={phone && r.shortLabel ? r.shortLabel : r.label}
                        labelAlign="start"
                        lineStyle={{ stroke: axisTextColor, strokeDasharray: "4 4" }}
                        // Seuil vertical : libellé couché le long de la ligne (angle lu par ChartsText), pas à l'horizontale où deux seuils proches se chevauchent. Le halo garde le texte lisible sur les points.
                        labelStyle={{
                            fill: axisTextColor,
                            fontSize: 12,
                            paintOrder: "stroke",
                            stroke: "var(--lana-surface-2)",
                            strokeWidth: 3,
                            ...("x" in r ? { angle: -90, textAnchor: "end" } : {}),
                        }}
                    />
                ))}
            </ScatterChart>
        </ChartContainerLib>
    );
};
