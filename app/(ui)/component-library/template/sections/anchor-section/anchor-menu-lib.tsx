"use client";

import React, { useRef, useState } from "react";
import { ChevronDown, ListTree, X } from "lucide-react";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { useAnchorSection } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-section-provider";
import { AnchorNavLib } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-nav-lib";
import { AnchorSection } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";

/**
 * AnchorNavLib pour petit écran : une barre collante qui dit où l'on est, et
 * ouvre le sommaire dans un panneau en bas d'écran (`<dialog>` modal : Échap,
 * focus retenu ; un toucher à côté le ferme).
 */
export function AnchorMenuLib({ sections, label, className }: { sections: AnchorSection[]; label?: string; className?: string }) {
    const { activeId } = useAnchorSection();
    const labels = useLanaLabels();
    const title = label ?? labels.sections.navLabel;
    const dialog = useRef<HTMLDialogElement>(null);
    const [open, setOpen] = useState(false);

    const current = sections
        .flatMap((section) => [section, ...(section.children ?? []).map((child) => ({ ...child, parent: section.label }))])
        .find((entry) => entry.id === activeId);
    const parent = current && "parent" in current ? current.parent : undefined;

    const show = () => {
        setOpen(true);
        dialog.current?.showModal();
        document.body.style.overflow = "hidden";
    };
    const close = () => dialog.current?.close();
    const onClose = () => {
        setOpen(false);
        document.body.style.overflow = "";
    };

    return (
        <div className={cn("anchor-menu xl:hidden", className)}>
            <button type="button" className="anchor-menu__bouton" aria-haspopup="dialog" aria-expanded={open} onClick={show}>
                <ListTree className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="anchor-menu__ou">
                    <span className="anchor-menu__surtitre">{parent ?? title}</span>
                    <span className="anchor-menu__titre">{current?.label ?? title}</span>
                </span>
                <ChevronDown className="w-5 h-5 shrink-0" aria-hidden="true" />
            </button>

            <dialog
                ref={dialog}
                className="anchor-menu__panneau"
                aria-label={title}
                onClose={onClose}
                onClick={(e) => e.target === e.currentTarget && close()}
            >
                {open && (
                    <div className="anchor-menu__contenu">
                        <button type="button" className="anchor-menu__fermer" aria-label={labels.common.close} onClick={close}>
                            <X className="w-5 h-5" aria-hidden="true" />
                        </button>
                        <AnchorNavLib sections={sections} label={title} onNavigate={close} />
                    </div>
                )}
            </dialog>
        </div>
    );
}
