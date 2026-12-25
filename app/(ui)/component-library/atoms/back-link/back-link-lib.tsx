"use client";

import React from "react";
import { ChevronLeft } from "lucide-react";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export interface BackLinkLibProps {
    /** Destination du lien. Pour naviguer sans rechargement, la page intercepte `onClick`. */
    href: string;
    /** Nom de l'endroit où le lien mène. */
    label: string;
    onClick?: React.MouseEventHandler<HTMLAnchorElement>;
    className?: string;
}

/** Lien de retour : chevron et nom de la destination. */
export function BackLinkLib({ href, label, onClick, className }: BackLinkLibProps) {
    const labels = useLanaLabels();
    return (
        <a href={href} onClick={onClick} aria-label={labels.backLink.ariaLabel(label)} className={cn("back-link-lib", className)}>
            <ChevronLeft aria-hidden className="size-5 shrink-0" />
            <span className="truncate">{label}</span>
        </a>
    );
}