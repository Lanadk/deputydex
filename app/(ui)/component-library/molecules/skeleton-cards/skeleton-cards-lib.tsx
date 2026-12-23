"use client";

import React from "react";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export interface SkeletonCardsLibProps {
    /** Nombre de cartes en attente. */
    count?: number;
    className?: string;
}

/** Cartes grisées à la place d'une liste en chargement. */
export function SkeletonCardsLib({ count = 3, className }: Readonly<SkeletonCardsLibProps>) {
    const label = useLanaLabels().common.loading;
    return (
        <div role="status" aria-label={label} className={cn("skeleton-cards-lib", className)}>
            {Array.from({ length: count }, (_, i) => <span key={i} className="skeleton-cards-lib__card" aria-hidden="true" />)}
        </div>
    );
}
