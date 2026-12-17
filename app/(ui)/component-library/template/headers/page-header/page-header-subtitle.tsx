"use client";

import React, { useId, useState } from "react";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";

type Props = {
    children: React.ReactNode;
    /** Contenu révélé avec le sous-titre déplié, sur téléphone seulement (la page l'affiche ailleurs à partir de `sm`). */
    more?: React.ReactNode;
};

/** Sous-titre coupé à deux lignes sur téléphone, avec « En savoir plus » ; entier à partir de `sm`. */
export function PageHeaderCollapsibleSubtitle({ children, more }: Props) {
    const [expanded, setExpanded] = useState(false);
    const id = useId();
    const labels = useLanaLabels().pageHeader;

    return (
        <>
            <div id={id}>
                <p className={`subtitle mt-2 ${expanded ? "" : "line-clamp-2 sm:line-clamp-none"}`}>
                    {children}
                </p>
                {expanded && more && <div className="mt-3 sm:hidden">{more}</div>}
            </div>
            <button
                type="button"
                className="page-header-lib__more sm:hidden"
                aria-expanded={expanded}
                aria-controls={id}
                onClick={() => setExpanded((value) => !value)}
            >
                {expanded ? labels.readLess : labels.readMore}
            </button>
        </>
    );
}
