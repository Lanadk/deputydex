"use client";

import React from "react";
import { BaseLayoutLib, FilterPanelLib, InputLib, PageHeaderLib, SelectLib, SkeletonCardsLib } from "lana-ui";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { useEffacerAuChangement, useRecherche, useUrlFiltres } from "@/app/(ui)/_shared/hook/use-url-filtres";
import { choix, TOUS } from "@/app/(ui)/components/debats/filtres-options";
import { DossierCard } from "@/app/(ui)/components/dossiers/dossier-card";
import { STATUT_OPTIONS, TYPE_OPTIONS } from "@/app/(ui)/components/dossiers/dossier-options";
import { ListePaginee } from "@/app/(ui)/components/liste/liste-paginee";
import { PeriodeChamps } from "@/app/(ui)/components/liste/periode-champs";
import { dossiersGateway } from "@/app/(ui)/gateways/dossiers/dossiers.gateway";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";

function DossiersListe({ legislature }: Readonly<{ legislature: number }>) {
    const [read, write] = useUrlFiltres();
    const { search, setSearch, q } = useRecherche();
    const page = Number(read("page")) || 1;
    const filters = { statut: read("statut"), type: read("type"), du: read("du"), au: read("au") };
    const request = { q, ...filters, page };
    const { data, loading, error, retry } = useAsyncData(
        () => dossiersGateway.getDossiersList(legislature, request),
        `${legislature}|${JSON.stringify(request)}`
    );
    const reset = () => {
        setSearch("");
        write({ q: "", statut: "", type: "", du: "", au: "" });
    };

    return (
        <div className="flex flex-col gap-3 w-full">
            <div className="debats-filtres">
                <InputLib label="Recherche" placeholder="Un sujet : logement, retraites…" value={search} onChange={setSearch} />
                <FilterPanelLib activeCount={Object.values(filters).filter(Boolean).length} onReset={reset}>
                    <SelectLib label="État" options={STATUT_OPTIONS} value={filters.statut || TOUS} onChange={(value) => write({ statut: choix(value) })} />
                    <SelectLib label="Type de texte" options={TYPE_OPTIONS} value={filters.type || TOUS} onChange={(value) => write({ type: choix(value) })} />
                    <PeriodeChamps label="Actif" du={filters.du} au={filters.au} onChange={write} />
                </FilterPanelLib>
            </div>
            <ListePaginee result={data} loading={loading} error={error} retry={retry} page={page} onPage={(p) => write({ page: String(p) })} nom="dossier">
                {(dossiers) => <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">{dossiers.map((dossier) => <DossierCard key={dossier.uid} dossier={dossier} />)}</div>}
            </ListePaginee>
        </div>
    );
}

export default function DossiersPageClient() {
    const { legislature } = useLegislature();
    useEffacerAuChangement(legislature?.number, ["du", "au", "page"]);

    return (
        <BaseLayoutLib>
            <div className="mb-4 border-b border-main pb-2 sm:mb-8 sm:pb-6">
                <PageHeaderLib
                    collapsible
                    title="Dossiers législatifs"
                    subtitle="Les textes étudiés par l'Assemblée : leur sujet, où ils en sont, et tout ce qui s'est fait dessus."
                />
            </div>
            {legislature ? <DossiersListe key={legislature.number} legislature={legislature.number} /> : <SkeletonCardsLib count={4} />}
        </BaseLayoutLib>
    );
}
