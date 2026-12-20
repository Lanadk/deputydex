"use client";

import React, {useMemo, useState} from "react";
import {TableLib} from "@/app/(ui)/component-library/molecules/table/table-lib";
import {FilterBarLib} from "@/app/(ui)/component-library/molecules/filter-bar/filter-bar-lib";
import {TableExportActions} from "@/app/(ui)/component-library/molecules/table/components/table-export-actions";
import {exportRows} from "@/app/(ui)/component-library/_core/export/export-rows";
import {TableConfig} from "@/app/(ui)/section-engine/blocks/table/table-config.types";
import {FilterBarQuery} from "@/app/(ui)/component-library/_core/filtering/filter-bar.types";
import {AnyRow, applyFilterBarQueryClient} from "@/app/(ui)/component-library/molecules/filter-bar/filter-bar-lib.client-query";
import {useBreakpoint} from "@/app/(ui)/component-library/_core/hooks/use-breakpoint";
import {TablePaginationLib} from "@/app/(ui)/component-library/molecules/table/components/table-pagination-lib";

/** Lignes affichées par page sur téléphone, sauf `mobilePageSize` dans la config du tableau. */
const MOBILE_PAGE_SIZE = 5;

interface BlockTableRendererProps {
    config: TableConfig;
    data: unknown[] | null;
    loading: boolean;
}

export function BlockTableRenderer({config, data, loading}: BlockTableRendererProps) {
    const phone = useBreakpoint() === "phone";
    const mobileSize = config.mobilePageSize ?? MOBILE_PAGE_SIZE;
    const limitedOnPhone = phone && mobileSize !== "all";
    const paginated = limitedOnPhone || config.pagination !== undefined;
    const pageSize = limitedOnPhone
        ? Math.min(mobileSize, config.pagination?.pageSize ?? mobileSize)
        : config.pagination?.pageSize ?? 10;

    const [query, setQuery] = useState<FilterBarQuery>({orderBy: [], where: {}});
    const [page, setPage] = useState(1);

    const filteredRows = useMemo(() => {
        const allRows = (data ?? []) as AnyRow[];
        if (!config.filter) return allRows;
        return applyFilterBarQueryClient(allRows, query);
    }, [data, query, config.filter]);

    // Options de select dépendantes des données (voir `TableFilterConfig.selectOptionsFromRows`) —
    // calculées sur TOUTES les lignes chargées, pas les lignes filtrées, sinon
    // choisir une option ferait disparaître les autres de la liste.
    const filterFields = useMemo(() => {
        const fields = config.filter?.filterFields;
        const fromRows = config.filter?.selectOptionsFromRows;
        if (!fields || !fromRows) return fields;
        const allRows = (data ?? []) as never[];
        return fields.map((f) => {
            const options = fromRows[f.field];
            return options ? {...f, selectOptions: options(allRows)} : f;
        });
    }, [config.filter, data]);

    const handleQueryChange = (q: FilterBarQuery) => {
        setPage(1);
        setQuery(q);
    };

    const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));

    const pageRows = useMemo(() => {
        if (!paginated) return filteredRows;
        const start = (Math.min(page, pageCount) - 1) * pageSize;
        return filteredRows.slice(start, start + pageSize);
    }, [filteredRows, page, pageCount, pageSize, paginated]);

    return (
        <div className="chart-lib flex flex-col gap-3">
            {(config.title || config.subtitle) && (
                <div className="chart-lib__header">
                    {config.title    && <span className="chart-lib__title">{config.title}</span>}
                    {config.subtitle && <span className="chart-lib__subtitle text-xs">{config.subtitle}</span>}
                </div>
            )}

            {config.filter && (
                <FilterBarLib
                    sortOptions={config.filter.sortOptions}
                    filterFields={filterFields}
                    applyMode={config.filter.applyMode}
                    onQueryChange={handleQueryChange}
                />
            )}

            {config.export && (
                // Pas de `title` ici : `config.title` est déjà affiché juste au-dessus
                // (chart-lib__header) — le répéter ici l'affichait deux fois de suite.
                <TableExportActions
                    hint={`${filteredRows.length} résultat(s)`}
                    onExportAction={(format) =>
                        exportRows(filteredRows, format, {
                            filenameBase:  config.export!.filenameBase,
                            csvColumns:    config.export!.csvColumns as never,
                            delimiter:     config.export!.delimiter     ?? ";",
                            includeBom:    config.export!.includeBom    ?? true,
                            addDateSuffix: config.export!.addDateSuffix ?? true,
                        })
                    }
                />
            )}

            <TableLib
                rows={pageRows}
                columns={config.columns}
                getRowKeyAction={config.getRowKey}
                loading={loading}
                emptyLabel="Aucun résultat"
                striped={config.striped}
            />

            {paginated && (!limitedOnPhone || pageCount > 1) && (
                <TablePaginationLib
                    page={Math.min(page, pageCount)}
                    pageCount={pageCount}
                    total={filteredRows.length}
                    onPrevAction={() => setPage((p) => Math.max(1, p - 1))}
                    onNextAction={() => setPage((p) => Math.min(pageCount, p + 1))}
                />
            )}
        </div>
    );
}