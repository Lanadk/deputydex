"use client";

import React, { useEffect } from "react";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import {useAnchorSection} from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-section-provider";
import {AnchorSection} from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";

interface AnchorNavLibProps {
    className?: string;
    sections: AnchorSection[];
    /** Label affiché au-dessus de la liste (défaut : "Sections") */
    label?: string;
}

/**
 * AnchorNavLib
 * Nav latérale sticky générique avec IntersectionObserver.
 * Utilisable sur n'importe quelle page via AnchorLayoutLib.
 */
export const AnchorNavLib: React.FC<AnchorNavLibProps> = ({ className,
                                                              sections,
                                                              label,
                                                          }) => {
    const { activeId, setActiveId } = useAnchorSection();
    const l = useLanaLabels().sections;
    label ??= l.navLabel;

    useEffect(() => {
        const observed = new Map<string, Element>();
        const ids = sections.flatMap(({ id, children }) => [id, ...(children ?? []).map((child) => child.id)]);
        const visible = new Set<string>();
        const top = (id: string) => document.getElementById(id)?.getBoundingClientRect().top ?? 0;
        const intersection = new IntersectionObserver(
            (entries) => {
                for (const { isIntersecting, target } of entries) {
                    if (isIntersecting) visible.add(target.id);
                    else visible.delete(target.id);
                }
                // L'entrée commencée le plus bas l'emporte (une sous-entrée sur sa section) ;
                // côte à côte, celle déjà active le reste, sinon la première.
                const shown = ids.filter((id) => visible.has(id));
                if (shown.length === 0) return;
                const lowest = Math.max(...shown.map(top));
                const level = shown.filter((id) => top(id) === lowest);
                setActiveId((active) => (level.includes(active) ? active : level[0]!));
            },
            { rootMargin: "-20% 0px -70% 0px", threshold: 0 }
        );

        // Les sections peuvent arriver APRÈS le montage de la nav (ex: les
        // sections qui ne s'affichent qu'une fois leurs données
        // chargée, un spinner avant) ou être remplacées par un re-rendu : on
        // (ré)attache l'observateur à chaque changement du DOM plutôt qu'une
        // seule fois, sinon la nav ne suit jamais le défilement.
        const attach = () => {
            for (const id of ids) {
                const el = document.getElementById(id);
                if (!el || observed.get(id) === el) continue;
                const previous = observed.get(id);
                if (previous) intersection.unobserve(previous);
                intersection.observe(el);
                observed.set(id, el);
            }
        };

        attach();
        const mutations = new MutationObserver(attach);
        mutations.observe(document.body, { childList: true, subtree: true });

        return () => {
            mutations.disconnect();
            intersection.disconnect();
        };
    }, [sections, setActiveId]);

    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        e.preventDefault();
        const el = document.getElementById(id);
        if (!el) return;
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
                    flex items-center gap-2.5 px-2.5 py-2 rounded-lg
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
        <nav aria-label={l.navAriaLabel(label)} className={className}>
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