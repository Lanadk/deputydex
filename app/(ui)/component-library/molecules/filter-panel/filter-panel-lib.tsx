"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { MEDIA_QUERIES } from "@/app/(ui)/component-library/_core/hooks/use-breakpoint";
import { useMediaQuery } from "@/app/(ui)/component-library/_core/hooks/use-media-query";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";

const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

type FilterPanelLibProps = {
    /** Les filtres : posés dans la page à partir de `sm`, dans le panneau en dessous. */
    children: React.ReactNode;
    /** Nombre de filtres qui s'écartent de leur valeur par défaut, affiché sur le bouton. */
    activeCount: number;
    /** Texte du bouton qui ferme le panneau, ex. « Voir les 1 284 résultats ». */
    resultLabel?: string;
    /** Remet les filtres à leur valeur par défaut ; bouton affiché seulement s'il y a des filtres actifs. */
    onReset?: () => void;
    title?: string;
    className?: string;
};

/**
 * Sur téléphone, un bouton « Filtrer (n) » ouvre les filtres dans un panneau qui monte du bas.
 * À partir de `sm`, le composant s'efface (`display: contents`) : les filtres restent des
 * éléments de la mise en page du parent (grille, flex), comme s'ils y étaient posés directement.
 * Le choix se fait en CSS, avec un seul exemplaire des filtres : pas de saut au chargement,
 * et l'état des filtres survit au passage d'un palier à l'autre.
 */
export function FilterPanelLib({
                                   children,
                                   activeCount,
                                   resultLabel,
                                   onReset,
                                   title,
                                   className = "",
                               }: FilterPanelLibProps) {
    const labels = useLanaLabels();
    const [open, setOpen] = useState(false);
    const atLeastSm = useMediaQuery(MEDIA_QUERIES.sm);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const sheetRef = useRef<HTMLDivElement>(null);
    const panelId = useId();
    const titleId = useId();

    // Passé en largeur `sm`, il n'y a plus de panneau : il ne doit pas rester ouvert ni bloquer le défilement.
    if (open && atLeastSm) setOpen(false);

    const close = () => {
        setOpen(false);
        triggerRef.current?.focus();
    };

    useEffect(() => {
        if (!open) return;
        const root = document.documentElement;
        const previousOverflow = root.style.overflow;
        root.style.overflow = "hidden";
        sheetRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
        return () => {
            root.style.overflow = previousOverflow;
        };
    }, [open]);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (!open) return;
        if (event.key === "Escape") {
            event.stopPropagation();
            close();
            return;
        }
        if (event.key !== "Tab" || !sheetRef.current) return;
        const focusables = Array.from(sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    };

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                className="filter-panel-lib__trigger btn-lib btn-lib--secondary btn-lib--medium gap-2"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen(true)}
            >
                <SlidersHorizontal size={18} aria-hidden="true"/>
                <span>{labels.filterPanel.trigger(activeCount)}</span>
            </button>

            <div className={`filter-panel-lib${open ? " filter-panel-lib--open" : ""} ${className}`}>
                <div className="filter-panel-lib__backdrop" aria-hidden="true" onClick={close}/>
                <div
                    ref={sheetRef}
                    id={panelId}
                    className="filter-panel-lib__sheet"
                    role={open ? "dialog" : undefined}
                    aria-modal={open ? true : undefined}
                    aria-labelledby={open ? titleId : undefined}
                    onKeyDown={handleKeyDown}
                >
                    <div className="filter-panel-lib__head">
                        <h2 id={titleId} className="filter-panel-lib__title">{title ?? labels.filterBar.filtersTitle}</h2>
                        <button type="button" className="filter-panel-lib__close" aria-label={labels.common.close} onClick={close}>
                            <X size={20} aria-hidden="true"/>
                        </button>
                    </div>

                    <div className="filter-panel-lib__body">{children}</div>

                    <div className="filter-panel-lib__foot">
                        {onReset && activeCount > 0 && (
                            <ButtonLib text={labels.common.reset} variant="secondary" onClick={onReset}/>
                        )}
                        <ButtonLib text={resultLabel ?? labels.filterPanel.seeResults} onClick={close}/>
                    </div>
                </div>
            </div>
        </>
    );
}
