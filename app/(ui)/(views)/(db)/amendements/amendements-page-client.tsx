"use client";

import React from "react";
import { BaseLayoutLib, FilterPanelLib, InputLib, PageHeaderLib, SelectLib, SkeletonCardsLib } from "lana-ui";
import { filterOptions, INSTANCE_OPTIONS, ISSUE_OPTIONS } from "@/app/(ui)/(views)/(db)/amendements/amendements-filters";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { useEffacerAuChangement, useRecherche, useUrlFiltres } from "@/app/(ui)/_shared/hook/use-url-filtres";
import { AmendementCard } from "@/app/(ui)/components/amendements/amendement-card";
import { choix, TOUS } from "@/app/(ui)/components/debats/filtres-options";
import { ListePaginee } from "@/app/(ui)/components/liste/liste-paginee";
import { SearchableSelect } from "@/app/(ui)/components/liste/searchable-select";
import { amendementsGateway } from "@/app/(ui)/gateways/amendements/amendements.gateway";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";

function AmendementsListe({ legislature }: Readonly<{ legislature: number }>) {
    const [read, write] = useUrlFiltres();
    const { search, setSearch, q } = useRecherche();
    const page = Number(read("page")) || 1;
    const filters = {
        issue: read("issue"), instance: read("instance"), groupe: read("groupe"), depute: read("depute"), dossier: read("dossier"),
    };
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
        write({ q: "", issue: "", instance: "", groupe: "", depute: "", dossier: "" });
    };

    return (
        <div className="flex flex-col gap-3 w-full">
            <div className="debats-filtres">
                <InputLib label="Recherche" placeholder="Un numéro, un nom, un dossier" value={search} onChange={setSearch} />
                <FilterPanelLib activeCount={Object.values(filters).filter(Boolean).length} onReset={reset}>
                    {select("issue", "Issue", ISSUE_OPTIONS)}
                    {select("instance", "Examen", INSTANCE_OPTIONS)}
                    <SearchableSelect
                        label="Dossier"
                        allLabel="Tous les dossiers"
                        options={dossiers}
                        value={filters.dossier}
                        onChange={(dossier) => write({ dossier })}
                    />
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
                </FilterPanelLib>
            </div>
            <ListePaginee result={data} loading={loading} error={error} retry={retry} page={page} onPage={(p) => write({ page: String(p) })} nom="amendement">
                {(amendements) => (
                    <div className="flex flex-col gap-3">
                        {amendements.map((amendement) => <AmendementCard key={amendement.uid} amendement={amendement} />)}
                    </div>
                )}
            </ListePaginee>
        </div>
    );
}

export default function AmendementsPageClient() {
    const { legislature } = useLegislature();
    useEffacerAuChangement(legislature?.number, ["dossier", "depute", "groupe", "page"]);

    return (
        <BaseLayoutLib>
            <div className="mb-4 border-b border-main pb-2 sm:mb-8 sm:pb-6">
                <PageHeaderLib
                    collapsible
                    title="Amendements"
                    subtitle="Les modifications proposées aux textes de loi : qui les dépose, pourquoi, et ce qu'elles deviennent."
                />
            </div>
            {legislature ? <AmendementsListe key={legislature.number} legislature={legislature.number} /> : <SkeletonCardsLib count={4} />}
        </BaseLayoutLib>
    );
}
