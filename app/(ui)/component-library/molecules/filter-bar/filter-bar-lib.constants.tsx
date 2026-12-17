'use client';

import { FilterBarLib } from "@/app/(ui)/component-library/molecules/filter-bar/filter-bar-lib";
import { FilterBarLibDebug } from "@/app/(ui)/component-library/molecules/filter-bar/filter-bar-lib-debug";
import { useEffect, useState } from "react";
import { FilterBarQuery } from "@/app/(ui)/component-library/_core/filtering/filter-bar.types";
import {
    DEMO_PEOPLE_FILTER_FIELDS,
    DEMO_PEOPLE_SORT_OPTIONS,
    DemoPerson,
    searchDemoPeople,
} from "@/app/(ui)/component-library/_demo/people.fixtures";

const CODE_BASIC_SORT = `import { FilterBarLib } from "@/app/(ui)/component-library/molecules/filter-bar/filter-bar-lib";

const SORT_OPTIONS = [
  { id: "nom-asc", label: "Nom A → Z", field: "nom", direction: "asc" },
  { id: "nom-desc", label: "Nom Z → A", field: "nom", direction: "desc" },
];

<FilterBarLib
  sortOptions={SORT_OPTIONS}
  onQueryChange={setQuery}
/>`;

const CODE_AND_SORT = `import { FilterBarLib } from "@/app/(ui)/component-library/molecules/filter-bar/filter-bar-lib";

const FILTER_FIELDS = [
  { field: "nom", label: "Nom", type: "string" },
  { field: "civilite", label: "Civilité", type: "enum", enumValues: ["M.", "Mme"] },
  { field: "date_naissance", label: "Date de naissance", type: "date" },
  { field: "score", label: "Score", type: "number" },
];

<FilterBarLib
  sortOptions={SORT_OPTIONS}
  filterFields={FILTER_FIELDS}
  onQueryChange={setQuery}
/>`;

const CODE_SERVER = `import { useEffect, useState } from "react";
import { FilterBarLib } from "@/app/(ui)/component-library/molecules/filter-bar/filter-bar-lib";

function Example() {
  const [query, setQuery] = useState({ orderBy: [], where: {} });
  const [people, setPeople] = useState([]);

  useEffect(() => {
    // votre API : elle reçoit la FilterBarQuery et renvoie une page de résultats
    searchPeople(query, page, pageSize).then((res) => setPeople(res.items));
  }, [query, page]);

  return (
    <>
      <FilterBarLib
        sortOptions={SORT_OPTIONS}
        filterFields={FILTER_FIELDS}
        applyMode="manual"
        onQueryChange={setQuery}
      />
      <table>{/* people.map(...) */}</table>
    </>
  );
}
`;

function BasicSort() {
    const [query, setQuery] = useState<FilterBarQuery>({ orderBy: [], where: {} });

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <FilterBarLib sortOptions={DEMO_PEOPLE_SORT_OPTIONS} onQueryChange={setQuery} />
            <FilterBarLibDebug query={query} />
        </div>
    );
}

function AndSort() {
    const [query, setQuery] = useState<FilterBarQuery>({ orderBy: [], where: {} });

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <FilterBarLib
                sortOptions={DEMO_PEOPLE_SORT_OPTIONS}
                filterFields={DEMO_PEOPLE_FILTER_FIELDS}
                onQueryChange={setQuery}
            />
            <FilterBarLibDebug query={query} />
        </div>
    );
}

export function PeopleWithServerPaginationExample() {
    const [query, setQuery] = useState<FilterBarQuery>({ orderBy: [], where: {} });
    const [page, setPage] = useState(1);
    const pageSize = 20;

    const [items, setItems] = useState<DemoPerson[]>([]);
    const [pageCount, setPageCount] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);

    // Remise à la page 1 quand la requête change, pendant le rendu plutôt que dans
    // un effet : https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
    const [prevQuery, setPrevQuery] = useState(query);
    if (query !== prevQuery) {
        setPrevQuery(query);
        setPage(1);
    }

    useEffect(() => {
        let cancelled = false;

        void (async () => {
            setLoading(true);
            try {
                const res = await searchDemoPeople(query, page, pageSize);
                if (!cancelled) {
                    setItems(res.items);
                    setPageCount(res.pageCount);
                    setTotal(res.total);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [query, page]);

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <FilterBarLib
                sortOptions={DEMO_PEOPLE_SORT_OPTIONS}
                filterFields={DEMO_PEOPLE_FILTER_FIELDS}
                applyMode="manual"
                onQueryChange={setQuery}
            />

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)}>
                    Précédent
                </button>

                <div style={{ color: "var(--lana-subtitle-accent)" }}>
                    Page {page} / {pageCount} — {total} résultat(s) {loading ? "· chargement…" : ""}
                </div>

                <button
                    type="button"
                    disabled={page >= pageCount || loading}
                    onClick={() => setPage((p) => p + 1)}
                >
                    Suivant
                </button>
            </div>

            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                <tr>
                    <th style={{ textAlign: "left" }}>Prénom</th>
                    <th style={{ textAlign: "left" }}>Nom</th>
                    <th style={{ textAlign: "left" }}>Profession</th>
                </tr>
                </thead>
                <tbody>
                {items.map((p) => (
                    <tr key={p.id}>
                        <td>{p.prenom}</td>
                        <td>{p.nom}</td>
                        <td>{p.profession}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}

export const getFilterBarSections = () => [
    {
        title: "Tri simple — une option active à la fois",
        code: CODE_BASIC_SORT,
        component: <BasicSort />,
    },
    {
        title: "Tri + And sort",
        code: CODE_AND_SORT,
        component: <AndSort />,
    },
    {
        title: "Filtrage et pagination côté serveur (API simulée)",
        code: CODE_SERVER,
        component: <PeopleWithServerPaginationExample />,
    },
];
