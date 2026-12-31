"use client";

import React from "react";
import { FilterPanelLib, InputLib, SelectLib } from "lana-ui";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { useRecherche, useUrlFiltres } from "@/app/(ui)/_shared/hook/use-url-filtres";
import { AmendementCard } from "@/app/(ui)/components/amendements/amendement-card";
import { filterOptions, INSTANCE_OPTIONS, ISSUE_OPTIONS } from "@/app/(ui)/components/amendements/amendements-filters";
import { choix, TOUS } from "@/app/(ui)/components/debats/filtres-options";
import { ListePaginee } from "@/app/(ui)/components/liste/liste-paginee";
import { PeriodeChamps } from "@/app/(ui)/components/liste/periode-champs";
import { SearchableSelect } from "@/app/(ui)/components/liste/searchable-select";
import { amendementsGateway } from "@/app/(ui)/gateways/amendements/amendements.gateway";

/** Les amendements, leurs filtres gardés dans l'adresse. */
export function AmendementsListe({ legislature, dossier }: Readonly<{
    legislature: number;
    /** Ceux d'un seul dossier : le filtre et le titre du dossier ne servent plus. */
    dossier?: string;
}>) {
    const [read, write] = useUrlFiltres();
    const { search, setSearch, q } = useRecherche();
    const page = Number(read("page")) || 1;
    const chosen = { issue: read("issue"), instance: read("instance"), groupe: read("groupe"), depute: read("depute"), dossier: dossier ? "" : read("dossier"), du: read("du"), au: read("au") };
    const filters = dossier ? { ...chosen, dossier } : chosen;
    const request = { q, ...filters, page };
    const { data, loading, error, retry } = useAsyncData(
        () => amendementsGateway.getAmendementsList(legislature, request),
        `${legislature}|${JSON.stringify(request)}`
    );
    const { data: available } = useAsyncData(
        () => amendementsGateway.getAmendementOptions(legislature, filters),
        `${legislature}|${JSON.stringify(filters)}`
    );
    const { dossiers, groupes, auteurs } = filterOptions(available ?? { dossiers: [], groupes: [], auteurs: [] });

    const select = (name: keyof typeof filters, label: string, options: { value: string; label: string }[]) => (
        <SelectLib label={label} options={options} value={filters[name] || TOUS} onChange={(value) => write({ [name]: choix(value) })} />
    );
    const reset = () => {
        setSearch("");
        write({ q: "", issue: "", instance: "", groupe: "", depute: "", dossier: "", du: "", au: "" });
    };

    return (
        <div className="flex flex-col gap-3 w-full">
            <div className="debats-filtres">
                <InputLib label="Recherche" placeholder={dossier ? "Un numéro, un nom" : "Un numéro, un nom, un dossier"} value={search} onChange={setSearch} />
                <FilterPanelLib activeCount={Object.values(chosen).filter(Boolean).length} onReset={reset}>
                    {select("issue", "Issue", ISSUE_OPTIONS)}
                    {select("instance", "Examen", INSTANCE_OPTIONS)}
                    {!dossier && (
                        <SearchableSelect
                            label="Dossier"
                            allLabel="Tous les dossiers"
                            options={dossiers}
                            value={filters.dossier}
                            onChange={(uid) => write({ dossier: uid })}
                        />
                    )}
                    <SelectLib
                        label="Groupe de l'auteur"
                        options={[{ value: TOUS, label: "Tous les groupes" }, ...groupes]}
                        value={filters.groupe || TOUS}
                        // L'auteur choisi n'est pas forcément du nouveau groupe.
                        onChange={(value) => write({ groupe: choix(value), depute: "" })}
                    />
                    <SearchableSelect
                        label="Auteur"
                        allLabel="Tous les auteurs"
                        options={auteurs}
                        value={filters.depute}
                        onChange={(depute) => write({ depute })}
                    />
                    <PeriodeChamps label="Déposé" du={filters.du} au={filters.au} onChange={write} />
                </FilterPanelLib>
            </div>
            <ListePaginee result={data} loading={loading} error={error} retry={retry} page={page} onPage={(p) => write({ page: String(p) })} nom="amendement">
                {(amendements) => (
                    <div className="flex flex-col gap-3">
                        {amendements.map((amendement) => <AmendementCard key={amendement.uid} amendement={amendement} hideDossier={Boolean(dossier)} />)}
                    </div>
                )}
            </ListePaginee>
        </div>
    );
}
