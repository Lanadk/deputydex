"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import { usePathname, useSearchParams } from "next/navigation";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { DeputesCardDTO } from "@/app/domains/deputes/dto/deputes-card.dto";
import DeputyCard from "@/app/(ui)/components/deputes/deputy-card";
import { DeputyFilter, SortDir } from "@/app/(ui)/components/deputes/deputy-filter";
import { SpinnerLib } from "@/app/(ui)/component-library/molecules/spinner/spinner-lib";
import { SpanLib } from "@/app/(ui)/component-library/atoms/span/span-lib";
import { AnchorLayoutFixHeader } from "@/app/(ui)/component-library/template/sections/anchor-section-header-fix/anchor-layout-fix-header";
import { normalizeForSearch } from "@/app/_shared/utils/string";
import { listeDeputesTitle } from "@/app/_shared/seo/assemblee-titles";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";

const ROW_ESTIMATE_SIZE = 320;

function getColumnCount(width: number): number {
    if (width >= 1024) return 5;
    if (width >= 768) return 4;
    if (width >= 640) return 3;
    return 2;
}

function useColumnCount(): number {
    const [columnCount, setColumnCount] = useState(2);

    useEffect(() => {
        const handleResize = () => {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setColumnCount(getColumnCount(window.innerWidth));
        };
        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    return columnCount;
}

export default function DeputesPageClient({
    total = null,
    totalLegislature = null,
}: {
    /** Députés en exercice de la législature en cours, lus côté serveur : annoncés dans le titre (HTML initial). */
    total?: number | null;
    totalLegislature?: number | null;
}) {
    const { legislature } = useLegislature();
    // null tant que la législature courante n'est pas chargée : aucune requête d'ici là.
    const legislatureNum = legislature?.number ?? null;
    const deputiesData = useAsyncData<DeputesCardDTO[]>(
        legislatureNum === null ? null : () => deputesGateway.getDeputesCards(legislatureNum),
        String(legislatureNum)
    );
    const deputies = useMemo(() => deputiesData.data ?? [], [deputiesData.data]);
    // Le chiffre du serveur vaut pour la législature en cours ; sur une autre, c'est la liste chargée.
    const meme = legislatureNum === null || legislatureNum === totalLegislature;
    const titre = listeDeputesTitle(meme ? total : deputiesData.data ? deputies.length : null);
    // Le groupe filtré vit dans l'URL (`?groupe=LFI-NFP`) : lien direct depuis
    // l'hémicycle ("Voir les députés"), partageable, conservé au rechargement.
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const selectedGroupe = searchParams.get("groupe") || null;
    const setSelectedGroupe = (code: string | null) => {
        const params = new URLSearchParams(searchParams.toString());
        if (code) params.set("groupe", code);
        else params.delete("groupe");
        const query = params.toString();
        // History API plutôt que router.replace : Next met à jour useSearchParams tout de suite,
        // sans aller-retour serveur qui retarderait l'affichage du groupe choisi.
        window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
    };
    const [sortDir, setSortDir] = useState<SortDir>("asc");
    const [searchQuery, setSearchQuery] = useState("");

    const filteredDeputies = useMemo(() => {
        let list = selectedGroupe
            ? deputies.filter((d) => d.deputeGroupeCode === selectedGroupe)
            : deputies;

        const query = normalizeForSearch(searchQuery);
        if (query) {
            list = list.filter((d) => normalizeForSearch(d.deputeFullName ?? "").includes(query));
        }

        return [...list].sort((a, b) => {
            const nomA = (a.deputeFullName ?? "").toLowerCase();
            const nomB = (b.deputeFullName ?? "").toLowerCase();
            return sortDir === "asc"
                ? nomA.localeCompare(nomB, "fr")
                : nomB.localeCompare(nomA, "fr");
        });
    }, [deputies, selectedGroupe, sortDir, searchQuery]);

    const columnCount = useColumnCount();
    const parentRef = useRef<HTMLDivElement | null>(null);
    const rowCount = Math.ceil(filteredDeputies.length / columnCount);
    const rowVirtualizer = useWindowVirtualizer({
        count: rowCount,
        estimateSize: () => ROW_ESTIMATE_SIZE,
        overscan: 5,
    });

    return (
        <AnchorLayoutFixHeader
            title={titre}
            collapsibleSubtitle
            subtitle="Parcourez l’ensemble des députés de l’Assemblée nationale, filtrez-les par groupe parlementaire ou rôle, et accédez à leur fiche détaillée."
            sections={[]}
            fixedBar={
                <DeputyFilter
                    count={filteredDeputies.length}
                    deputies={deputies}
                    selectedGroupe={selectedGroupe}
                    sortDir={sortDir}
                    searchQuery={searchQuery}
                    onSelectGroupeAction={setSelectedGroupe}
                    onSortDirAction={setSortDir}
                    onSearchQueryAction={setSearchQuery}
                />
            }
        >
            {deputiesData.error ? (
                <ErrorStateLib
                    message="Impossible de charger les députés pour le moment."
                    onRetry={deputiesData.retry}
                />
            ) : deputiesData.loading ? (
                <div className="flex items-center justify-center h-64">
                    <SpinnerLib />
                </div>
            ) : filteredDeputies.length === 0 ? (
                <div className="flex items-center justify-center h-32">
                    <SpanLib className="text-subtitle-accent">Aucun résultat</SpanLib>
                </div>
            ) : (
                <div ref={parentRef} className="w-full">
                    <div
                        style={{
                            height: rowVirtualizer.getTotalSize(),
                            position: "relative",
                            width: "100%",
                        }}
                    >
                        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                            const start = virtualRow.index * columnCount;
                            const rowDeputies = filteredDeputies.slice(start, start + columnCount);

                            return (
                                <div
                                    key={virtualRow.key}
                                    data-index={virtualRow.index}
                                    ref={rowVirtualizer.measureElement}
                                    style={{
                                        position: "absolute",
                                        top: 0,
                                        left: 0,
                                        width: "100%",
                                        transform: `translateY(${virtualRow.start}px)`,
                                        display: "grid",
                                        gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
                                    }}
                                    className="gap-4 py-2"
                                >
                                    {rowDeputies.map((d) => (
                                        <DeputyCard
                                            key={d.deputeUID}
                                            uid={d.deputeUID}
                                            nom={d.deputeFullName}
                                            groupe={d.deputeGroupeCode}
                                            image={d.deputeImage}
                                            role={d.deputeRole}
                                        />
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </AnchorLayoutFixHeader>
    );
}
