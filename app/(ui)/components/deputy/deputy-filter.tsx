"use client";

import React, { useMemo } from "react";
import { SpanLib } from "@/app/(ui)/component-library/atoms/span/span-lib";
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
                                onClick={() => onSelectGroupeAction(null)}
                                className={`min-h-10 sm:min-h-0 px-3 py-1 rounded-full text-xs font-bold border-2 transition-all ${
                                    selectedGroupe === null
                                        ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-[var(--btn-primary-bg)]"
                                        : "border-main text-subtitle-accent opacity-70 hover:opacity-100"
                                }`}
                            >
                                Tous
                            </button>
                            {groupes.map((code) => {
                                const theme = getGroupCardTheme(getCanonicalGroupCode(code));
                                const label = getGroupFullLabel(code);
                                const isActive = selectedGroupe === code;
                                return (
                                    <button
                                        key={code}
                                        onClick={() => onSelectGroupeAction(isActive ? null : code)}
                                        title={label}
                                        className="min-h-10 sm:min-h-0 px-3 py-1 rounded-full text-xs font-bold border-2 transition-all"
                                        style={
                                            isActive
                                                ? {
                                                      background: `linear-gradient(90deg, ${theme.bg[0]}, ${theme.bg[1]})`,
                                                      color: theme.text,
                                                      borderColor: theme.border,
                                                  }
                                                : {
                                                      background: "transparent",
                                                      color: theme.border,
                                                      borderColor: theme.border,
                                                      opacity: 0.7,
                                                  }
                                        }
                                    >
                                        {label}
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
