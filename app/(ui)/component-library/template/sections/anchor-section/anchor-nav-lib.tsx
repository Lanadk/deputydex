"use client";

import React, { useEffect, useRef } from "react";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import {activeAnchor} from "@/app/(ui)/component-library/template/sections/anchor-section/active-anchor";
import {useAnchorSection} from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-section-provider";
import {AnchorSection} from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";

interface AnchorNavLibProps {
    className?: string;
    sections: AnchorSection[];
    /** Label affiché au-dessus de la liste (défaut : "Sections") */
    label?: string;
    /** Appelé avant d'aller à une entrée (fermeture du panneau qui contient la nav). */
    onNavigate?: () => void;
}

/**
 * AnchorNavLib
 * Nav latérale sticky générique, qui suit le défilement (`activeAnchor`).
 * Utilisable sur n'importe quelle page via AnchorLayoutLib.
 */
export const AnchorNavLib: React.FC<AnchorNavLibProps> = ({ className,
                                                              sections,
                                                              label,
                                                              onNavigate,
                                                          }) => {
    const { activeId, setActiveId, pinnedRef } = useAnchorSection();
    const nav = useRef<HTMLElement>(null);
    const l = useLanaLabels().sections;
    label ??= l.navLabel;

    useEffect(() => {
        const ids = sections.flatMap(({ id, children }) => [id, ...(children ?? []).map((child) => child.id)]);
        let frame = 0;
        const update = () => {
            frame = 0;
            if (pinnedRef.current) return;
            const positions = ids.flatMap((id) => {
                const el = document.getElementById(id);
                if (!el || el.checkVisibility?.() === false) return [];
                const line = Number.parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
                return [{ id, top: el.getBoundingClientRect().top, line }];
            });
            setActiveId((current) => activeAnchor(positions, current) ?? current);
        };
        const schedule = () => {
            frame ||= requestAnimationFrame(update);
        };
        const unpin = () => {
            pinnedRef.current = null;
        };
        const gestures = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

        window.addEventListener("scroll", schedule, { capture: true, passive: true });
        window.addEventListener("resize", schedule);
        // Fin du défilement de la page déclenché par le clic (sans capture : pas celui du sommaire).
        window.addEventListener("scrollend", unpin);
        for (const gesture of gestures) window.addEventListener(gesture, unpin, { capture: true, passive: true });
        // Les sections arrivent et grandissent après le montage de la nav (données chargées).
        const mutations = new MutationObserver(schedule);
        mutations.observe(document.body, { childList: true, subtree: true });
        schedule();

        return () => {
            cancelAnimationFrame(frame);
            frame = 0;
            window.removeEventListener("scroll", schedule, { capture: true });
            window.removeEventListener("resize", schedule);
            window.removeEventListener("scrollend", unpin);
            for (const gesture of gestures) window.removeEventListener(gesture, unpin, { capture: true });
            mutations.disconnect();
        };
    }, [sections, setActiveId, pinnedRef]);

    // Un long sommaire défile à part : l'entrée active doit rester visible.
    useEffect(() => {
        const link = nav.current?.querySelector<HTMLElement>(".sidebar-link--active");
        const box = nav.current?.parentElement;
        if (!link || !box || box.scrollHeight <= box.clientHeight) return;
        const { top, bottom } = link.getBoundingClientRect();
        const frame = box.getBoundingClientRect();
        if (top < frame.top) box.scrollTop -= frame.top - top;
        else if (bottom > frame.bottom) box.scrollTop += bottom - frame.bottom;
    }, [activeId]);

    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        e.preventDefault();
        const el = document.getElementById(id);
        if (!el) return;
        pinnedRef.current = id;
        onNavigate?.();
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        setActiveId(id);
    };

    const link = (id: string, content: React.ReactNode, textClass = "text-sm font-medium") => {
        const isActive = activeId === id;
        return (
            <a
                href={`#${id}`}
                onClick={(e) => handleClick(e, id)}
                className={`
                    flex items-center gap-2.5 px-2.5 py-2 max-xl:min-h-11 rounded-lg
                    ${textClass} transition-transform duration-150
                    sidebar-link
                    ${isActive ? "sidebar-link--active" : ""}
                `}
            >
                <span
                    className="w-0.5 h-4 rounded-full shrink-0 transition-transform duration-200"
                    style={{
                        backgroundColor: isActive ? "var(--lana-accent)" : "transparent",
                        opacity: isActive ? 1 : 0,
                    }}
                />
                {content}
            </a>
        );
    };

    return (
        <nav ref={nav} aria-label={l.navAriaLabel(label)} className={className}>
            <p
                className="text-xs font-bold uppercase tracking-widest mb-3 px-2"
                style={{ color: "var(--lana-subtitle-accent)" }}
            >
                {label}
            </p>

            <ul className="flex flex-col gap-0.5">
                {sections.map(({ id, label: sectionLabel, icon: Icon, children }) => (
                    <li key={id}>
                        {link(
                            id,
                            <><Icon className="w-4 h-4 shrink-0" /><span className="leading-tight">{sectionLabel}</span></>,
                            children?.length ? "text-sm font-bold anchor-nav__parent" : undefined,
                        )}
                        {children && children.length > 0 && (
                            <ul className="anchor-nav__sous-liste">
                                {children.map((child) => (
                                    <li key={child.id}>
                                        {link(child.id, <span className="leading-tight">{child.label}</span>, "text-xs font-normal")}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </li>
                ))}
            </ul>
        </nav>
    );
};