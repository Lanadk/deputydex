"use client";

import React from "react";
import { SpanLib } from "@/app/(ui)/component-library/atoms/span/span-lib";

export type ColumnDef<T> = {
    id: string;
    header: React.ReactNode;
    cell: (row: T) => React.ReactNode;
    align?: "left" | "center" | "right";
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
};

export function TableLib<T>({
                                rows,
                                columns,
                                getRowKeyAction,
                                loading = false,
                                emptyLabel = "Aucun résultat",
                                striped = false,
                                highlightedRowKey = null,
                            }: TableLibProps<T>) {
    return (
        <div className={striped ? "table-lib table-lib--striped" : "table-lib"}>
            <div className="table-lib__wrap">
                <table className="table-lib__table">
                    <thead className="table-lib__thead">
                    <tr className="table-lib__tr">
                        {columns.map((c) => (
                            <th
                                key={c.id}
                                className="table-lib__th"
                                style={{
                                    textAlign: c.align ?? "center",
                                    width: c.width,
                                }}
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
                                <SpanLib>Chargement…</SpanLib>
                            </td>
                        </tr>
                    ) : rows.length === 0 ? (
                        <tr className="table-lib__tr">
                            <td className="table-lib__td" colSpan={columns.length}>
                                <SpanLib>{emptyLabel}</SpanLib>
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
                                        {c.cell(row)}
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