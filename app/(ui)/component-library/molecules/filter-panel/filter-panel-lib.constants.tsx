"use client";

import React, { useState } from "react";
import { FilterPanelLib } from "@/app/(ui)/component-library/molecules/filter-panel/filter-panel-lib";
import { InputLib } from "@/app/(ui)/component-library/molecules/input/input-lib";
import { SelectLib } from "@/app/(ui)/component-library/molecules/select/select-lib";

const DEFAULTS = { resultat: "tous", type: "tous" };

const RESULTAT_OPTIONS = [
    { value: "tous", label: "Tous les résultats" },
    { value: "adopte", label: "Adopté" },
    { value: "rejete", label: "Rejeté" },
];

const TYPE_OPTIONS = [
    { value: "tous", label: "Tous les types" },
    { value: "SPO", label: "Scrutin public ordinaire" },
    { value: "SPS", label: "Scrutin public solennel" },
];

const CODE_GRID = `<div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 sm:grid-cols-3 items-end">
  <InputLib label="Recherche" value={search} onChange={setSearch} />
  <FilterPanelLib
    activeCount={countActiveFilters(filters)}
    resultLabel={\`Voir \${total} résultat(s)\`}
    onReset={() => setFilters(DEFAULTS)}
  >
    <SelectLib label="Résultat" ... />
    <SelectLib label="Type" ... />
  </FilterPanelLib>
</div>
`;

function FilterPanelGridExample() {
    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState(DEFAULTS);
    const activeCount = (Object.keys(DEFAULTS) as (keyof typeof DEFAULTS)[])
        .filter((key) => filters[key] !== DEFAULTS[key]).length;

    return (
        <div className="flex flex-col gap-3">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 sm:grid-cols-3 items-end">
                <InputLib label="Recherche" placeholder="Rechercher dans le titre" value={search} onChange={setSearch}/>
                <FilterPanelLib
                    activeCount={activeCount}
                    resultLabel="Voir 42 résultat(s)"
                    onReset={() => setFilters(DEFAULTS)}
                >
                    <SelectLib
                        label="Résultat"
                        options={RESULTAT_OPTIONS}
                        value={filters.resultat}
                        onChange={(resultat) => setFilters((prev) => ({ ...prev, resultat }))}
                    />
                    <SelectLib
                        label="Type"
                        options={TYPE_OPTIONS}
                        value={filters.type}
                        onChange={(type) => setFilters((prev) => ({ ...prev, type }))}
                    />
                </FilterPanelLib>
            </div>
            <span className="text-sm text-subtitle-accent">
                Filtres : {filters.resultat} · {filters.type} — {activeCount} actif(s)
            </span>
        </div>
    );
}

export const getFilterPanelSections = () => [
    {
        title: "Recherche visible, filtres en panneau sur téléphone (réduire la fenêtre sous 640 px)",
        code: CODE_GRID,
        component: <FilterPanelGridExample/>,
    },
];
