"use client";

import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { SpinnerLib } from "@/app/(ui)/component-library/molecules/spinner/spinner-lib";
import { TablePaginationLib } from "@/app/(ui)/component-library/molecules/table/components/table-pagination-lib";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { SearchHitItem } from "@/app/(ui)/components/search/search-hit-item";
import { SearchBreakdown, SearchTopDeputies, SearchUnderstood } from "@/app/(ui)/components/search/search-understood";
import { searchGateway } from "@/app/(ui)/gateways/search/search.gateway";
import { formatNombreFr } from "@/app/_shared/utils/number";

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
};

/**
 * Résultats d'une recherche. À monter avec une `key` par requête : chaque
 * recherche repart du spinner, sans montrer les résultats de la précédente.
 */
export function SearchResults({ params, onPageChange, onRefine }: Props) {
    const { data, loading, error, retry } = useAsyncData(
        () => searchGateway.search(params),
        new URLSearchParams(params).toString(),
    );

    if (error) return <ErrorStateLib message="La recherche est indisponible pour le moment." onRetry={retry} />;
    if (loading || !data) return <SearchPending />;
    const understood = data.interpretation && (
        <SearchUnderstood
            query={params.q ?? ""}
            interpretation={data.interpretation}
            onLiteral={() => onRefine({ literal: "yes" })}
        />
    );
    if (data.total === 0) {
        return (
            <section aria-label="Résultats">
                {understood}
                <p className="search-results__count">Aucun résultat pour « {params.q} ».</p>
            </section>
        );
    }

    return (
        <section aria-label="Résultats">
            {understood}
            {data.topDeputies.length > 0 && (
                <SearchTopDeputies deputies={data.topDeputies} onSelect={(uid) => onRefine({ deputy: uid })} />
            )}
            {data.breakdowns.map((breakdown) => (
                <SearchBreakdown key={breakdown.title} breakdown={breakdown} />
            ))}
            <p className="search-results__count">
                {formatNombreFr(data.total, { max: 0 })} résultat{data.total > 1 ? "s" : ""}
            </p>
            <ul className="search-results__list">
                {data.items.map((hit) => (
                    <li key={hit.id}>
                        <SearchHitItem hit={hit} />
                    </li>
                ))}
            </ul>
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
