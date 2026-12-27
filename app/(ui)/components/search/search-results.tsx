"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { BareButtonLib } from "@/app/(ui)/component-library/atoms/bare-button/bare-button-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { SpinnerLib } from "@/app/(ui)/component-library/molecules/spinner/spinner-lib";
import { TablePaginationLib } from "@/app/(ui)/component-library/molecules/table/components/table-pagination-lib";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { SearchHitItem } from "@/app/(ui)/components/search/search-hit-item";
import { changeKind } from "@/app/(ui)/components/search/search-filters";
import { SearchSections } from "@/app/(ui)/components/search/search-sections";
import { SearchRanking } from "@/app/(ui)/components/search/search-ranking";
import { SearchVoters } from "@/app/(ui)/components/search/search-voters";
import { SearchBreakdown, SearchTopDeputies, SearchUnderstood } from "@/app/(ui)/components/search/search-understood";
import { searchGateway } from "@/app/(ui)/gateways/search/search.gateway";
import type { SearchResultDTO } from "@/app/domains/search/dto/search-result.dto";
import { formatNombreFr } from "@/app/_shared/utils/number";

// Les fiches et leurs sections ne sont chargées que si un graphique est demandé.
const SearchCharts = dynamic(() => import("@/app/(ui)/(views)/search/search-charts"), { ssr: false });

export function SearchPending() {
    return (
        <div className="search-results__pending" role="status" aria-label="Recherche en cours">
            <SpinnerLib />
        </div>
    );
}

type Props = {
    /** Paramètres de la recherche : `q`, `page` et les filtres actifs. */
    params: Record<string, string>;
    onPageChange: (page: number) => void;
    /** Écrit des paramètres dans l'adresse (filtre choisi depuis les résultats). */
    onRefine: (changes: Record<string, string>) => void;
    /** La réponse est là : les onglets et les filtres s'y accordent. */
    onLoaded: (result: SearchResultDTO) => void;
};

/**
 * Résultats d'une recherche. À monter avec une `key` par requête : chaque
 * recherche repart du spinner, sans montrer les résultats de la précédente.
 */
export function SearchResults({ params, onPageChange, onRefine, onLoaded }: Props) {
    const { data, loading, error, retry } = useAsyncData(
        () => searchGateway.search(params),
        new URLSearchParams(params).toString(),
    );

    useEffect(() => {
        if (data) onLoaded(data);
    }, [data, onLoaded]);

    if (error) return <ErrorStateLib message="La recherche est indisponible pour le moment." onRetry={retry} />;
    if (loading || !data) return <SearchPending />;
    const understood = data.interpretation && (
        <SearchUnderstood
            query={params.q ?? ""}
            interpretation={data.interpretation}
            onLiteral={() => onRefine({ literal: "yes" })}
        />
    );
    const charts = data.interpretation && data.interpretation.charts?.length > 0 && (
        <SearchCharts charts={data.interpretation.charts} legislature={data.interpretation.legislature} />
    );
    if (data.ranking) {
        return (
            <section aria-label="Résultats">
                {understood}
                <SearchRanking ranking={data.ranking} />
            </section>
        );
    }
    const dossier = data.dossier && (
        <p className="search-results__dossier">
            Amendements et scrutins du dossier « {data.dossier.title} »
            <BareButtonLib className="search-link" onClick={() => onRefine({ dossier: "" })}>
                Retirer
            </BareButtonLib>
        </p>
    );
    if (data.total === 0) {
        return (
            <section aria-label="Résultats">
                {dossier}
                {understood}
                {charts}
                {!charts && !data.interpretation?.answer && (
                    <p className="search-results__count">
                        {params.q ? `Aucun résultat pour « ${params.q} ».` : "Aucun amendement ni scrutin."}
                    </p>
                )}
            </section>
        );
    }

    return (
        <section aria-label="Résultats">
            {dossier}
            {understood}
            {data.voters && <SearchVoters voters={data.voters} />}
            {charts}
            {data.topDeputies.length > 0 && (
                <SearchTopDeputies deputies={data.topDeputies} onSelect={(uid) => onRefine({ deputy: uid })} />
            )}
            {data.breakdowns.map((breakdown) => (
                <SearchBreakdown key={breakdown.title} breakdown={breakdown} />
            ))}
            {data.items.length === 0 ? (
                <SearchSections sections={data.sections ?? []} onSelect={(kind) => onRefine(changeKind(kind))} />
            ) : (
                <>
                    <p className="search-results__count">
                        {formatNombreFr(data.total, { max: 0 })} résultat{data.total > 1 ? "s" : ""}
                    </p>
                    <ul className="search-results__list">
                        {data.items.map((hit) => (
                            <li key={`${hit.kind}-${hit.id}`}>
                                <SearchHitItem hit={hit} />
                            </li>
                        ))}
                    </ul>
                </>
            )}
            {data.pageCount > 1 && (
                <TablePaginationLib
                    page={data.page}
                    pageCount={data.pageCount}
                    onPrevAction={() => onPageChange(data.page - 1)}
                    onNextAction={() => onPageChange(data.page + 1)}
                />
            )}
        </section>
    );
}
