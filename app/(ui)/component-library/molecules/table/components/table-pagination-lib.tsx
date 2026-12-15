"use client";

import React from "react";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { SpanLib } from "@/app/(ui)/component-library/atoms/span/span-lib";

type Props = {
    page: number;
    pageCount: number;
    total?: number;
    loading?: boolean;

    onPrevAction: () => void;
    onNextAction: () => void;
    /** Affiche « Première » quand fourni. */
    onFirstAction?: () => void;
    /** Affiche « Dernière » quand fourni. */
    onLastAction?: () => void;
};

export function TablePaginationLib({
                                       page,
                                       pageCount,
                                       total,
                                       loading,
                                       onPrevAction,
                                       onNextAction,
                                       onFirstAction,
                                       onLastAction,
                                   }: Props) {
    const auDebut = page <= 1 || !!loading;
    const aLaFin = page >= pageCount || !!loading;
    return (
        <div className="table-pagination">
            {onFirstAction && (
                <ButtonLib
                    text="Première"
                    size="small"
                    variant="secondary"
                    onClick={onFirstAction}
                    type="button"
                    disabled={auDebut}
                />
            )}
            <ButtonLib
                text="Précédent"
                size="small"
                variant="secondary"
                onClick={onPrevAction}
                type="button"
                disabled={auDebut}
            />

            <SpanLib className="table-pagination__info">
                Page {page} / {pageCount}
                {typeof total === "number" ? ` — ${total} résultat(s)` : ""}
                {loading ? " — chargement..." : ""}
            </SpanLib>

            <ButtonLib
                text="Suivant"
                size="small"
                variant="secondary"
                onClick={onNextAction}
                type="button"
                disabled={aLaFin}
            />

            {onLastAction && (
                <ButtonLib
                    text="Dernière"
                    size="small"
                    variant="secondary"
                    onClick={onLastAction}
                    type="button"
                    disabled={aLaFin}
                />
            )}
        </div>
    );
}