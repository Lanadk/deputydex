"use client";

import React from "react";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";

export type ChartLegendItem = {
    /** Identifiant de la série, requis pour une légende cliquable (sinon le libellé). */
    id?: string;
    label: string;
    color: string;
};

interface ChartLegendLibProps {
    items: ChartLegendItem[];
    /**
     * Légende cliquable : séries choisies par le lecteur (vide = toutes affichées)
     * et bascule d'un item. Sans `onToggle`, légende simple.
     */
    selected?: string[];
    onToggle?: (id: string) => void;
    onReset?: () => void;
}

/**
 * Légende HTML (pas SVG) pour les charts polaires (Donut/Pie) — remplace la
 * légende intégrée de `@mui/x-charts`, qui réserve une hauteur/largeur fixe
 * indépendante du nombre d'items : avec beaucoup de labels (~25 items), le
 * SVG et sa légende débordaient de
 * `.chart-lib__body` au lieu de s'adapter. Ici, du flexbox HTML classique
 * (`flex-wrap`) qui pousse la hauteur de la carte plutôt que de déborder —
 * voir `.chart-legend-lib` dans chart-legend-lib.css.
 */
export const ChartLegendLib: React.FC<ChartLegendLibProps> = ({ items, selected = [], onToggle, onReset }) => {
    const labels = useLanaLabels().chart;
    if (items.length === 0) return null;

    if (!onToggle) {
        return (
            <div className="chart-legend-lib">
                {items.map((item, i) => (
                    <div className="chart-legend-lib__item" key={`${item.label}-${i}`}>
                        <span className="chart-legend-lib__swatch" style={{ backgroundColor: item.color }} />
                        <span className="chart-legend-lib__label">{item.label}</span>
                    </div>
                ))}
            </div>
        );
    }

    const filtre = selected.length > 0;
    return (
        <div className="chart-legend-lib" role="group" aria-label={labels.legendGroup}>
            {items.map((item, i) => {
                const id = item.id ?? item.label;
                const choisi = selected.includes(id);
                return (
                    <button
                        type="button"
                        key={`${id}-${i}`}
                        aria-pressed={choisi}
                        className={`chart-legend-lib__item chart-legend-lib__item--toggle${filtre && !choisi ? " chart-legend-lib__item--off" : ""}`}
                        onClick={() => onToggle(id)}
                    >
                        <span className="chart-legend-lib__swatch" style={{ backgroundColor: item.color }} />
                        <span className="chart-legend-lib__label">{item.label}</span>
                    </button>
                );
            })}
            {filtre && onReset && (
                <button type="button" className="chart-legend-lib__reset" onClick={onReset}>
                    {labels.showAll}
                </button>
            )}
        </div>
    );
};

/** Ajoute ou retire `id` des séries choisies. */
export function toggleLegendSelection(selected: string[], id: string): string[] {
    return selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id];
}

/**
 * Résout la couleur de chaque item comme le ferait `@mui/x-charts` en
 * interne, pour que la légende custom reste alignée avec les couleurs
 * réellement dessinées dans le donut/pie — un item qui porte sa couleur la
 * garde, les autres cyclent sur la palette dans l'ordre des items, exactement
 * comme `colors={defaultChartColors}` passé au chart MUI.
 */
export function buildLegendItems<T extends { label: string; color?: string; id?: string | number }>(
    items: T[],
    defaultColors: readonly string[]
): ChartLegendItem[] {
    return items.map((item, i) => ({
        ...(item.id !== undefined ? { id: String(item.id) } : {}),
        label: item.label,
        color: item.color ?? defaultColors[i % defaultColors.length] ?? "",
    }));
}
