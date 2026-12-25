"use client";

import React, { useId, useState } from "react";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export interface MobileDisclosureLibProps {
    children: React.ReactNode;
    /** Remplacent les libellés du bouton. */
    showLabel?: string;
    hideLabel?: string;
    className?: string;
}

/** Contenu replié derrière un bouton sur petit écran, toujours ouvert et sans bouton à partir de `lg`. */
export function MobileDisclosureLib({ children, showLabel, hideLabel, className }: Readonly<MobileDisclosureLibProps>) {
    const [open, setOpen] = useState(false);
    const id = useId();
    const labels = useLanaLabels().mobileDisclosure;
    return (
        <div className={cn("flex flex-col", className)}>
            <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="self-start text-xs font-medium text-accent lg:hidden">
                {open ? (hideLabel ?? labels.hide) : (showLabel ?? labels.show)}
            </button>
            <div id={id} className={cn(!open && "hidden lg:block")}>{children}</div>
        </div>
    );
}
