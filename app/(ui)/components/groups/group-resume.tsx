"use client";

import React from "react";

type GroupResumeProps = {
    legislature: number | null;
    activeGroupsCount: number;
};

/** Carte « Groupes actifs » à partir de `sm` ; sur téléphone, une ligne « N groupes actifs · Législature X ». */
export const GroupResume: React.FC<GroupResumeProps> = ({
                                                          legislature,
                                                          activeGroupsCount,
                                                      }) => {
    return (
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 sm:h-full sm:flex-col sm:flex-nowrap sm:items-stretch sm:gap-x-0 sm:rounded-xl sm:border sm:border-main sm:bg-surface-1 sm:p-5 sm:shadow-sm">
            <p className="hidden sm:block text-sm font-semibold text-main">
                Groupes actifs
            </p>

            <p className="order-last sm:order-none sm:mt-1 text-xs text-subtitle-accent">
                <span className="sm:hidden" aria-hidden="true">· </span>
                Législature {legislature ?? "—"}
            </p>

            <div className="flex items-baseline gap-2 sm:mt-5 sm:items-end sm:gap-3">
                <span className="text-kpi sm:text-4xl font-bold leading-none text-main">
                    {activeGroupsCount}
                </span>
                <span className="text-sm text-subtitle-accent sm:pb-1">
                    groupe{activeGroupsCount > 1 ? "s" : ""} actif{activeGroupsCount > 1 ? "s" : ""}
                </span>
            </div>

            <p className="hidden sm:block mt-4 text-sm leading-6 text-subtitle-accent">
                Nombre de groupes parlementaires actifs pour la législature sélectionnée,
                hors non-inscrits.
            </p>
        </div>
    );
};
