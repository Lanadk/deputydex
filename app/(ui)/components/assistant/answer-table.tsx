import type { ReactNode } from "react";
import { TableLib, type ColumnDef } from "@/app/(ui)/component-library/molecules/table/table-lib";

type Row = { key: string; cells: string[] };

/** Le tableau d'une réponse : la première ligne porte les titres des colonnes. */
export function AnswerTable({ rows: [headers = [], ...lines], renderCell }: Readonly<{ rows: string[][]; renderCell: (text: string) => ReactNode }>) {
    const columns: ColumnDef<Row>[] = headers.map((header, i) => ({ id: String(i), header, align: "left", cell: ({ cells }) => renderCell(cells[i] ?? "") }));
    return <TableLib rows={lines.map((cells, i) => ({ key: String(i), cells }))} columns={columns} getRowKeyAction={({ key }) => key} striped />;
}