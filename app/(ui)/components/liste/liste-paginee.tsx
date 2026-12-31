"use client";

import React from "react";
import { ErrorStateLib, SkeletonCardsLib, TablePaginationLib } from "lana-ui";
import type { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import { compter } from "@/app/_shared/utils/compter";

/** Une page de résultats : le compte, la liste et la pagination, ou l'état qui en tient lieu. */
export function ListePaginee<T>({ result, loading, error, retry, page, onPage, nom, children }: Readonly<{
    result: PaginatedResult<T> | undefined;
    loading: boolean;
    error: boolean;
    retry: () => void;
    page: number;
    onPage: (page: number) => void;
    nom: string;
    children: (items: T[]) => React.ReactNode;
}>) {
    if (error) return <ErrorStateLib onRetry={retry} />;
    if (!result) return <SkeletonCardsLib count={4} />;
    return (
        <>
            <span className="expandable-card-list__count" aria-live="polite">{compter(result.total, nom)}</span>
            {result.items.length === 0 && <p className="expandable-card-list__empty">Rien ne correspond. Essaie d&apos;élargir les filtres.</p>}
            {loading ? <SkeletonCardsLib count={4} /> : children(result.items)}
            <TablePaginationLib
                page={page}
                pageCount={result.pageCount}
                total={result.total}
                loading={loading}
                onPrevAction={() => onPage(Math.max(1, page - 1))}
                onNextAction={() => onPage(Math.min(result.pageCount, page + 1))}
            />
        </>
    );
}
