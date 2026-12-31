"use client";

import React from "react";
import { type ColumnDef, TableLib } from "lana-ui";
import { formatNombreFr } from "@/app/_shared/utils/number";
import type { AmendementCreditsDTO, CreditsDTO } from "@/app/contracts/api.types";

/** « +12 000 000 € » : le signe dit si les crédits sont ouverts ou annulés. */
export function formatCredits(amount: number): string {
    const sign = amount > 0 ? "+" : amount < 0 ? "−" : "";
    return `${sign}${formatNombreFr(Math.abs(amount), { max: 0 })} €`;
}

type Row = CreditsDTO & { id: string; level: "programme" | "ligne" | "solde" };

function rowsOf({ programmes, soldeAe, soldeCp }: AmendementCreditsDTO): Row[] {
    return [
        ...programmes.flatMap((programme, index): Row[] => [
            { ...programme, id: `${index}`, level: "programme" },
            ...programme.lignes.map((ligne, rank): Row => ({ ...ligne, id: `${index}-${rank}`, level: "ligne" })),
        ]),
        { id: "solde", level: "solde", libelle: "Solde", ae: soldeAe, cp: soldeCp },
    ];
}

const amountCell = (row: Row, amount: number) => (
    <span className={`amendement-credits__${row.level} amendement-credits__montant`}>{formatCredits(amount)}</span>
);

const COLUMNS: ColumnDef<Row>[] = [
    { id: "libelle", header: "Programme", align: "left", cell: (row) => <span className={`amendement-credits__${row.level}`}>{row.libelle}</span> },
    { id: "ae", header: "Autorisations d'engagement", align: "right", width: 190, cell: (row) => amountCell(row, row.ae) },
    { id: "cp", header: "Crédits de paiement", align: "right", width: 190, cell: (row) => amountCell(row, row.cp) },
];

/** Les crédits déplacés entre les programmes d'une mission du budget. */
export function AmendementCredits({ credits }: Readonly<{ credits: AmendementCreditsDTO }>) {
    return (
        <>
            <TableLib rows={rowsOf(credits)} columns={COLUMNS} getRowKeyAction={(row) => row.id} ariaLabel="Crédits déplacés par l'amendement" />
            <p className="amendement-page__aide">
                Autorisations d&apos;engagement : la dépense que l&apos;État peut promettre. Crédits de paiement : ce qu&apos;il peut payer dans l&apos;année.
            </p>
        </>
    );
}
