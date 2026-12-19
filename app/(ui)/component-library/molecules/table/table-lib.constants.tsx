"use client";

import React, {useMemo, useState} from "react";
import type {ColumnDef} from "@/app/(ui)/component-library/molecules/table/table-lib";
import {TableLib} from "@/app/(ui)/component-library/molecules/table/table-lib";
import {TablePaginationLib} from "@/app/(ui)/component-library/molecules/table/components/table-pagination-lib";
import {FilterBarLib} from "@/app/(ui)/component-library/molecules/filter-bar/filter-bar-lib";
import {DEMO_PEOPLE_FILTER_FIELDS, DEMO_PEOPLE_SORT_OPTIONS, DemoPerson, makeDemoPeople} from "@/app/(ui)/component-library/_demo/people.fixtures";
import {FilterBarQuery} from "@/app/(ui)/component-library/_core/filtering/filter-bar.types";
import {applyFilterBarQueryClient} from "@/app/(ui)/component-library/molecules/filter-bar/filter-bar-lib.client-query";
import {TableExportActions} from "@/app/(ui)/component-library/molecules/table/components/table-export-actions";
import {exportRows} from "@/app/(ui)/component-library/_core/export/export-rows";
import {CsvColumn} from "@/app/(ui)/component-library/_core/export/csv";

const columns: ColumnDef<DemoPerson>[] = [
    {
        id: "prenom",
        header: "Prénom",
        cell: (a) => a.prenom,
    },
    {
        id: "nom",
        header: "Nom",
        cell: (a) => a.nom,
    },
    {
        id: "profession",
        header: "Profession",
        cell: (a) => a.profession,
    },
    {
        id: "naissance",
        header: "Naissance",
        cell: (a) => a.date_naissance,
    },
];

const CODE_NO_PAGINATION = `import { TableLib } from "@/app/(ui)/component-library/molecules/table/table-lib";

const columns = [
  { id: "prenom", header: "Prénom", cell: (a) => a.prenom },
  { id: "nom", header: "Nom", cell: (a) => a.nom },
  { id: "profession", header: "Profession", cell: (a) => a.profession },
  { id: "naissance", header: "Naissance", cell: (a) => a.date_naissance },
];

<TableLib
  rows={people}
  columns={columns}
  getRowKeyAction={(a) => a.id}
/>
`;

const CODE_LOCAL_PAGINATION = `import { useMemo, useState } from "react";
import { TableLib } from "@/app/(ui)/component-library/molecules/table/table-lib";
import { TablePaginationLib } from "@/app/(ui)/component-library/molecules/table/components/table-pagination-lib";

function Example({ people }) {
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const pageCount = Math.max(1, Math.ceil(people.length / pageSize));

  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return people.slice(start, start + pageSize);
  }, [people, page, pageSize]);

  return (
    <>
      <TableLib rows={pageRows} columns={columns} getRowKey={(a) => a.id} />

      <TablePaginationLib
        page={page}
        pageCount={pageCount}
        total={people.length}
        onPrev={() => setPage((p) => Math.max(1, p - 1))}
        onNext={() => setPage((p) => Math.min(pageCount, p + 1))}
        onFirstAction={() => setPage(1)}
        onLastAction={() => setPage(pageCount)}
      />
    </>
  );
}
`;

function TableNoPaginationExample() {
    const people = useMemo(() => makeDemoPeople(12), []);

    return (
        <TableLib
            rows={people}
            columns={columns}
            getRowKeyAction={(a) => a.id}
            emptyLabel="Aucune personne"
        />
    );
}

const CODE_STRIPED = `<TableLib
  rows={people}
  columns={columns}
  getRowKeyAction={(a) => a.id}
  striped
/>
`;

function TableStripedExample() {
    const people = useMemo(() => makeDemoPeople(12), []);

    return (
        <TableLib
            rows={people}
            columns={columns}
            getRowKeyAction={(a) => a.id}
            emptyLabel="Aucune personne"
            striped
        />
    );
}

const CODE_HIGHLIGHT = `<TableLib
  rows={people}
  columns={columns}
  getRowKeyAction={(a) => a.id}
  striped
  highlightedRowKey="1003" // ex. la ligne d'où l'on vient
/>
`;

function TableHighlightExample() {
    const people = useMemo(() => makeDemoPeople(6), []);

    return (
        <TableLib
            rows={people}
            columns={columns}
            getRowKeyAction={(a) => a.id}
            striped
            highlightedRowKey="1003"
        />
    );
}

const CODE_MOBILE_LAYOUT = `// Sous 750px, par défaut (mobileLayout="cards") chaque ligne devient une carte
// « libellé | valeur » : le texte long passe à la ligne, sans défilement horizontal.
<TableLib rows={people} columns={columns} getRowKeyAction={(a) => a.id} />

// Pour garder le tableau et le faire défiler horizontalement :
<TableLib rows={people} columns={columns} getRowKeyAction={(a) => a.id} mobileLayout="scroll" />
`;

const LONG_TEXT_COLUMNS: ColumnDef<DemoPerson>[] = [
    ...columns,
    {
        id: "note",
        header: "Note",
        align: "left",
        cell: (a) => `${a.prenom} ${a.nom} exerce le métier de ${a.profession.toLowerCase()} et a fourni un commentaire volontairement long pour montrer le retour à la ligne.`,
    },
];

function TableMobileLayoutExample() {
    const people = useMemo(() => makeDemoPeople(3), []);

    return (
        <div style={{display: "flex", flexDirection: "column", gap: 16}}>
            <TableLib rows={people} columns={LONG_TEXT_COLUMNS} getRowKeyAction={(a) => a.id} striped/>
            <TableLib rows={people} columns={LONG_TEXT_COLUMNS} getRowKeyAction={(a) => a.id} mobileLayout="scroll"/>
        </div>
    );
}

function TableWithLocalPaginationExample() {
    const people = useMemo(() => makeDemoPeople(67), []);
    const [page, setPage] = useState(1);
    const pageSize = 10;
    const pageCount = Math.max(1, Math.ceil(people.length / pageSize));

    const pageRows = useMemo(() => {
        const start = (page - 1) * pageSize;
        return people.slice(start, start + pageSize);
    }, [people, page, pageSize]);

    return (
        <div style={{display: "flex", flexDirection: "column", gap: 10}}>
            <TableLib
                rows={pageRows}
                columns={columns}
                getRowKeyAction={(a) => a.id}
                emptyLabel="Aucune personne"
            />

            <TablePaginationLib
                page={page}
                pageCount={pageCount}
                total={people.length}
                onPrevAction={() => setPage((p) => Math.max(1, p - 1))}
                onNextAction={() => setPage((p) => Math.min(pageCount, p + 1))}
                onFirstAction={() => setPage(1)}
                onLastAction={() => setPage(pageCount)}
            />
        </div>
    );
}

function TableWithFilterNoPaginationExample() {
    const all = useMemo(() => makeDemoPeople(60), []);
    const [query, setQuery] = useState<FilterBarQuery>({orderBy: [], where: {}});

    const filtered = useMemo(() => applyFilterBarQueryClient(all, query), [all, query]);

    return (
        <div style={{display: "flex", flexDirection: "column", gap: 16}}>
            <FilterBarLib
                sortOptions={DEMO_PEOPLE_SORT_OPTIONS}
                filterFields={DEMO_PEOPLE_FILTER_FIELDS}
                applyMode="manual"
                onQueryChange={setQuery}
            />

            <TableLib
                rows={filtered}
                columns={columns}
                getRowKeyAction={(a) => a.id}
                emptyLabel="Aucune personne"
            />
        </div>
    );
}

function TableWithFilterAndLocalPaginationExample() {
    const all = useMemo(() => makeDemoPeople(200), []);
    const [query, setQuery] = useState<FilterBarQuery>({orderBy: [], where: {}});
    const [page, setPage] = useState(1);
    const pageSize = 10;

    const filtered = useMemo(() => applyFilterBarQueryClient(all, query), [all, query]);

    const handleQueryChange = (q: FilterBarQuery) => {
        setPage(1);
        setQuery(q);
    };

    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));

    const pageRows = useMemo(() => {
        const start = (page - 1) * pageSize;
        return filtered.slice(start, start + pageSize);
    }, [filtered, page, pageSize]);

    return (
        <div style={{display: "flex", flexDirection: "column", gap: 16}}>
            <FilterBarLib
                sortOptions={DEMO_PEOPLE_SORT_OPTIONS}
                filterFields={DEMO_PEOPLE_FILTER_FIELDS}
                applyMode="auto"
                onQueryChange={handleQueryChange}
            />

            <TableLib rows={pageRows} columns={columns} getRowKeyAction={(a) => a.id} emptyLabel="Aucune personne"/>

            <TablePaginationLib
                page={page}
                pageCount={pageCount}
                total={filtered.length}
                onPrevAction={() => setPage((p) => Math.max(1, p - 1))}
                onNextAction={() => setPage((p) => Math.min(pageCount, p + 1))}
            />
        </div>
    );
}


function TableWithFilterExportAndLocalPaginationExample() {
    const all = useMemo(() => makeDemoPeople(200), []);

    const [query, setQuery] = useState<FilterBarQuery>({
        orderBy: [],
        where: {},
    });

    const [page, setPage] = useState(1);
    const pageSize = 10;

    const filtered = useMemo(
        () => applyFilterBarQueryClient(all, query),
        [all, query]
    );

    const handleQueryChange = (q: FilterBarQuery) => {
        setPage(1);
        setQuery(q);
    };

    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));

    const pageRows = useMemo(() => {
        const start = (page - 1) * pageSize;
        return filtered.slice(start, start + pageSize);
    }, [filtered, page, pageSize]);

    const PEOPLE_CSV_COLUMNS: CsvColumn<DemoPerson>[] = [
        {header: "id", value: (a) => a.id},
        {header: "prenom", value: (a) => a.prenom},
        {header: "nom", value: (a) => a.nom},
        {header: "profession", value: (a) => a.profession},
        {header: "date_naissance", value: (a) => a.date_naissance},
    ];

    return (
        <div style={{display: "flex", flexDirection: "column", gap: 16}}>
            <FilterBarLib
                sortOptions={DEMO_PEOPLE_SORT_OPTIONS}
                filterFields={DEMO_PEOPLE_FILTER_FIELDS}
                applyMode="auto"
                onQueryChange={handleQueryChange}
            />

            <TableExportActions
                title="Personnes"
                hint={`Export : ${filtered.length} résultat(s) filtré(s)`}
                onExportAction={(format) => exportRows(filtered, format, {
                        filenameBase: "personnes_export",
                        csvColumns: PEOPLE_CSV_COLUMNS,
                        delimiter: ";",
                        includeBom: true,
                        addDateSuffix: true,
                    }
                )}
            />

            <TableLib
                rows={pageRows}
                columns={columns}
                getRowKeyAction={(a) => a.id}
                emptyLabel="Aucune personne"
            />

            <TablePaginationLib
                page={page}
                pageCount={pageCount}
                total={filtered.length}
                onPrevAction={() => setPage((p) => Math.max(1, p - 1))}
                onNextAction={() => setPage((p) => Math.min(pageCount, p + 1))}
            />
        </div>
    );
}


export const getTableSections = () => [
    {
        title: "Table — sans pagination (liste courte)",
        code: CODE_NO_PAGINATION,
        component: <TableNoPaginationExample/>,
    },
    {
        title: "Table — lignes zébrées (striped)",
        code: CODE_STRIPED,
        component: <TableStripedExample/>,
    },
    {
        title: "Table — ligne mise en évidence (highlightedRowKey)",
        code: CODE_HIGHLIGHT,
        component: <TableHighlightExample/>,
    },
    {
        title: "Table — affichage mobile (mobileLayout : cards / scroll)",
        code: CODE_MOBILE_LAYOUT,
        component: <TableMobileLayoutExample/>,
    },
    {
        title: "Table — pagination locale (client-side)",
        code: CODE_LOCAL_PAGINATION,
        component: <TableWithLocalPaginationExample/>,
    },
    {
        title: "Table + FilterBar (client-side) — sans pagination",
        code: "// Voir implémentation dans table.constants.tsx",
        component: <TableWithFilterNoPaginationExample/>,
    },
    {
        title: "Table + FilterBar (client-side) — pagination locale",
        code: "// Voir implémentation dans table.constants.tsx",
        component: <TableWithFilterAndLocalPaginationExample/>,
    },
    {
        title: "Table + FilterBar + Export (CSV / JSON)",
        code: "// Export basé sur les résultats filtrés (pas la pagination)",
        component: <TableWithFilterExportAndLocalPaginationExample/>,
    },
];
