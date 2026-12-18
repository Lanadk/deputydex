"use client";

import React, { useMemo } from "react";
import { SpanLib } from "@/app/(ui)/component-library/atoms/span/span-lib";
import { BadgeLib } from "@/app/(ui)/component-library/atoms/badge/badge-lib";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { InputLib } from "@/app/(ui)/component-library/molecules/input/input-lib";
import { FilterPanelLib } from "@/app/(ui)/component-library/molecules/filter-panel/filter-panel-lib";
import { DeputesCardDTO } from "@/app/domains/deputes/dto/deputes-card.dto";
import {
    getCanonicalGroupCode,
    getGroupCardTheme,
    getGroupFullLabel,
} from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";

export type SortDir = "asc" | "desc";

/** Badge de groupe cliquable : le choisi est cerclé, les autres s'estompent tant qu'un groupe est choisi. */
function chipClassName(isActive: boolean, hasSelection: boolean): string {
    const state = isActive
        ? "outline-2 outline-offset-2 outline-[var(--foreground)]"
        : hasSelection ? "opacity-55 hover:opacity-100" : "";
    return `inline-flex min-h-10 sm:min-h-0 items-center rounded-full font-semibold transition-opacity ${state}`;
}

type DeputyFilterProps = {
    count: number;
    deputies: DeputesCardDTO[];
    selectedGroupe: string | null;
    sortDir: SortDir;
    searchQuery: string;
    onSelectGroupeAction: (code: string | null) => void;
    onSortDirAction: (dir: SortDir) => void;
    onSearchQueryAction: (query: string) => void;
};

export const DeputyFilter: React.FC<DeputyFilterProps> = ({
                                                                count,
                                                                deputies,
                                                                selectedGroupe,
                                                                sortDir,
                                                                searchQuery,
                                                                onSelectGroupeAction,
                                                                onSortDirAction,
                                                                onSearchQueryAction,
                                                            }) => {
    const groupes = useMemo(() => {
        const codes = new Set<string>();
        for (const d of deputies) {
            if (d.deputeGroupeCode) codes.add(d.deputeGroupeCode);
        }
        return Array.from(codes).sort((a, b) => a.localeCompare(b, "fr"));
    }, [deputies]);

    const resultLabel = `${count} résultat${count > 1 ? "s" : ""}`;

    return (
        <div className="flex w-full flex-col gap-2 sm:gap-4 sm:rounded-xl sm:border sm:border-main sm:bg-surface-1 sm:p-5 sm:shadow-sm">
            <div className="hidden sm:flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-main">
                        Trier et filtrer les députés
                    </p>
                    <p className="text-xs text-subtitle-accent">
                        Affinez l’affichage par groupe parlementaire ou ordre alphabétique.
                    </p>
                </div>

                <SpanLib className="text-subtitle-accent">{resultLabel}</SpanLib>
            </div>

            {/* Téléphone : recherche et bouton « Filtrer » sur une ligne. À partir de sm, ce bloc s'efface et ses enfants reprennent leur place dans la colonne. */}
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:contents">
                <div className="flex items-center gap-2">
                    <span className="hidden sm:inline text-xs font-medium text-subtitle-accent">Rechercher :</span>
                    <div className="min-w-0 flex-1 sm:min-w-[180px] sm:max-w-xs">
                        <InputLib
                            value={searchQuery}
                            onChange={onSearchQueryAction}
                            placeholder="Nom ou prénom..."
                        />
                    </div>
                </div>

                <FilterPanelLib
                    activeCount={selectedGroupe ? 1 : 0}
                    resultLabel={`Voir ${count} député${count > 1 ? "s" : ""}`}
                    onReset={() => onSelectGroupeAction(null)}
                >
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-subtitle-accent">Trier :</span>
                        {(["asc", "desc"] as SortDir[]).map((dir) => (
                            <ButtonLib
                                key={dir}
                                text={dir === "asc" ? "A → Z" : "Z → A"}
                                size="small"
                                variant={sortDir === dir ? "primary" : "secondary"}
                                onClick={() => onSortDirAction(dir)}
                            />
                        ))}
                    </div>

                    {groupes.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="w-full sm:w-auto text-xs font-medium text-subtitle-accent">Groupe :</span>
                            <button
                                type="button"
                                aria-pressed={selectedGroupe === null}
                                onClick={() => onSelectGroupeAction(null)}
                                className={chipClassName(selectedGroupe === null, selectedGroupe !== null)}
                            >
                                <BadgeLib text="Tous" variant={selectedGroupe === null ? "primary" : "secondary"}/>
                            </button>
                            {groupes.map((code) => {
                                const theme = getGroupCardTheme(getCanonicalGroupCode(code));
                                const label = getGroupFullLabel(code);
                                const isActive = selectedGroupe === code;
                                const badgeStyle = { backgroundColor: theme.badgeBg, color: theme.badgeText };
                                return (
                                    <button
                                        key={code}
                                        type="button"
                                        aria-label={label}
                                        aria-pressed={isActive}
                                        onClick={() => onSelectGroupeAction(isActive ? null : code)}
                                        className={chipClassName(isActive, selectedGroupe !== null)}
                                    >
                                        {/* Téléphone : le sigle, pour que les groupes tiennent sur peu de lignes ; nom complet à partir de sm. */}
                                        <span className="inline-flex sm:hidden"><BadgeLib text={code} style={badgeStyle}/></span>
                                        <span className="hidden sm:inline-flex"><BadgeLib text={label} style={badgeStyle}/></span>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </FilterPanelLib>
            </div>

            <SpanLib className="sm:hidden text-subtitle-accent">{resultLabel}</SpanLib>
        </div>
    );
};
