"use client";

import React from "react";
import { SpanLib } from "@/app/(ui)/component-library/atoms/span/span-lib";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export type ColumnDef<T> = {
    id: string;
    header: React.ReactNode;
    cell: (row: T) => React.ReactNode;
    align?: "left" | "center" | "right";
    /** Largeur fixe ; les colonnes sans largeur se partagent la place restante à parts égales. */
    width?: string | number;
};

type TableLibProps<T> = {
    rows: T[];
    columns: ColumnDef<T>[];
    getRowKeyAction: (row: T) => string;

    loading?: boolean;
    emptyLabel?: string;
    /** Lignes alternées en fond contrasté (zébrage), pour les tableaux longs. */
    striped?: boolean;
    /** Clé (`getRowKeyAction`) de la ligne mise en évidence (ex. l'entité d'où l'on vient), marquée `aria-current`. */
    highlightedRowKey?: string | null;
    /**
     * Rendu sur petit écran (< 750px) : `cards` (défaut) empile chaque ligne en carte « libellé : valeur »,
     * `scroll` garde le tableau et le fait défiler horizontalement.
     */
    mobileLayout?: "cards" | "scroll";
    className?: string;
};

function hasHeaderLabel(header: React.ReactNode): boolean {
    return header !== null && header !== undefined && header !== false && header !== "";
}

/** Largeur plancher d'une colonne sans `width` : en dessous, le tableau défile au lieu d'écraser son contenu. */
export const LARGEUR_MIN_COLONNE_LIBRE = 120;

/**
 * Largeur minimale du tableau : les colonnes de largeur fixe (nombre ou `px`) plus le plancher
 * de chaque colonne libre. Une largeur dans une autre unité compte comme une colonne libre.
 */
export function largeurMinTable(columns: ReadonlyArray<Pick<ColumnDef<unknown>, "width">>): number {
    return columns.reduce((total, c) => {
        if (typeof c.width === "number") return total + c.width;
        if (typeof c.width === "string" && /^\d+(\.\d+)?px$/.test(c.width.trim())) return total + parseFloat(c.width);
        return total + LARGEUR_MIN_COLONNE_LIBRE;
    }, 0);
}

export function TableLib<T>({
                                rows,
                                columns,
                                getRowKeyAction,
                                loading = false,
                                emptyLabel,
                                striped = false,
                                highlightedRowKey = null,
                                mobileLayout = "cards",
                                className,
                            }: TableLibProps<T>) {
    const labels = useLanaLabels();
    const tableStyle = { "--table-lib-min-width": `${largeurMinTable(columns)}px` } as React.CSSProperties;
    return (
        <div
            className={cn(
                "table-lib",
                striped && "table-lib--striped",
                mobileLayout === "cards" && "table-lib--mobile-cards",
                className,
            )}
        >
            <div className="table-lib__wrap">
                <table className="table-lib__table" style={tableStyle}>
                    <colgroup>
                        {columns.map((c) => <col key={c.id} style={{ width: c.width }} />)}
                    </colgroup>
                    <thead className="table-lib__thead">
                    <tr className="table-lib__tr">
                        {columns.map((c) => (
                            <th
                                key={c.id}
                                className="table-lib__th"
                                style={{ textAlign: c.align ?? "center" }}
                            >
                                {c.header}
                            </th>
                        ))}
                    </tr>
                    </thead>

                    <tbody className="table-lib__tbody">
                    {loading ? (
                        <tr className="table-lib__tr">
                            <td className="table-lib__td" colSpan={columns.length}>
                                <div className="table-lib__td-value"><SpanLib>{labels.common.loading}</SpanLib></div>
                            </td>
                        </tr>
                    ) : rows.length === 0 ? (
                        <tr className="table-lib__tr">
                            <td className="table-lib__td" colSpan={columns.length}>
                                <div className="table-lib__td-value"><SpanLib>{emptyLabel ?? labels.table.empty}</SpanLib></div>
                            </td>
                        </tr>
                    ) : (
                        rows.map((row) => {
                            const key = getRowKeyAction(row);
                            const highlighted = highlightedRowKey !== null && key === highlightedRowKey;
                            return (
                            <tr
                                key={key}
                                className={highlighted ? "table-lib__tr table-lib__tr--highlight" : "table-lib__tr"}
                                aria-current={highlighted || undefined}
                            >
                                {columns.map((c) => (
                                    <td
                                        key={c.id}
                                        className="table-lib__td"
                                        style={{ textAlign: c.align ?? "center" }}
                                    >
                                        {/* Libellé affiché seulement en mode cartes, où l'en-tête est masqué */}
                                        {hasHeaderLabel(c.header) && (
                                            <span className="table-lib__td-label">{c.header}</span>
                                        )}
                                        <div className="table-lib__td-value">{c.cell(row)}</div>
                                    </td>
                                ))}
                            </tr>
                            );
                        })
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}