"use client";

import React, { useRef, useState } from "react";
import { ChevronDown, ListTree, X } from "lucide-react";
import { BareButtonLib } from "@/app/(ui)/component-library/atoms/bare-button/bare-button-lib";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { SpanLib } from "@/app/(ui)/component-library/atoms/span/span-lib";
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
            <BareButtonLib className="anchor-menu__bouton" aria-haspopup="dialog" aria-expanded={open} onClick={show}>
                <ListTree className="w-5 h-5 shrink-0" aria-hidden="true" />
                <SpanLib className="anchor-menu__ou">
                    <SpanLib className="anchor-menu__surtitre">{parent ?? title}</SpanLib>
                    <SpanLib className="anchor-menu__titre">{current?.label ?? title}</SpanLib>
                </SpanLib>
                <ChevronDown className="w-5 h-5 shrink-0" aria-hidden="true" />
            </BareButtonLib>

            <dialog
                ref={dialog}
                className="anchor-menu__panneau"
                aria-label={title}
                onClose={onClose}
                onClick={(e) => e.target === e.currentTarget && close()}
            >
                {open && (
                    <div className="anchor-menu__contenu">
                        <ButtonLib variant="tertiary" size="small" icon={X} ariaLabel={labels.common.close} className="anchor-menu__fermer" onClick={close} />
                        <AnchorNavLib sections={sections} label={title} onNavigate={close} />
                    </div>
                )}
            </dialog>
        </div>
    );
}
