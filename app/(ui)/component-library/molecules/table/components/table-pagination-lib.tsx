"use client";

import React from "react";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { SpanLib } from "@/app/(ui)/component-library/atoms/span/span-lib";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";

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
    className?: string;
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
                                       className = "",
                                   }: Props) {
    const l = useLanaLabels().table;
    const auDebut = page <= 1 || !!loading;
    const aLaFin = page >= pageCount || !!loading;
    return (
        <div className={`table-pagination ${className}`}>
            {onFirstAction && (
                <ButtonLib
                    text={l.first}
                    size="small"
                    variant="secondary"
                    onClick={onFirstAction}
                    type="button"
                    disabled={auDebut}
                />
            )}
            <ButtonLib
                text={l.previous}
                size="small"
                variant="secondary"
                onClick={onPrevAction}
                type="button"
                disabled={auDebut}
            />

            <SpanLib className="table-pagination__info">
                {l.pageInfo(page, pageCount)}
                {typeof total === "number" ? l.totalInfo(total) : ""}
                {loading ? l.loadingInfo : ""}
            </SpanLib>

            <ButtonLib
                text={l.next}
                size="small"
                variant="secondary"
                onClick={onNextAction}
                type="button"
                disabled={aLaFin}
            />

            {onLastAction && (
                <ButtonLib
                    text={l.last}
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