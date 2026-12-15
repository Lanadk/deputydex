"use client";

import React from "react";
import { useTabSection } from "@/app/(ui)/component-library/template/sections/tab-section/tab-section-provider";
import { tabId, tabPanelId } from "@/app/(ui)/component-library/template/sections/tab-section/tab.types";
import { AnchorSection } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";
import { AnchorSectionProvider } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-section-provider";
import { AnchorNavLib } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-nav-lib";

interface TabPanelLibProps {
    className?: string;
    /** Id de l'onglet (celui passé à TabLayout / TabBarLib). */
    id: string;
    /**
     * Sections de l'onglet (ses sous-thèmes). Dès une, une nav latérale les
     * liste (AnchorNavLib : suit le défilement, un clic y mène), pour que tous
     * les onglets gardent la même mise en page. Sans sections : toute la largeur.
     */
    sections?: AnchorSection[];
    /** Titre de la nav des sections (défaut : "Sections"). */
    navLabel?: string;
    children: React.ReactNode;
}

/**
 * Panneau d'un onglet de TabLayout : visible seulement quand l'onglet est
 * ouvert. Les autres restent montés, masqués (`hidden`) : une section `lazy`
 * se charge à la première ouverture de son onglet, puis n'est plus rechargée.
 */
export function TabPanelLib({ className, id, sections = [], navLabel, children }: TabPanelLibProps) {
    const { activeId } = useTabSection();
    // Les sections de l'onglet sont espacées par le conteneur (gap), pas par leurs marges.
    const contenu = <div className="tab-panel__sections">{children}</div>;
    return (
        <div role="tabpanel" id={tabPanelId(id)} aria-labelledby={tabId(id)} hidden={activeId !== id} className={className}>
            {sections.length > 0 ? (
                <AnchorSectionProvider initialId={sections[0]?.id}>
                    <div className="flex gap-8 items-start">
                        {/* --sticky-offset : hauteur d'un en-tête collé au-dessus, s'il y en a un. */}
                        <aside className="hidden xl:block w-52 shrink-0 sticky top-[var(--sticky-offset,2rem)] self-start">
                            <AnchorNavLib sections={sections} label={navLabel} />
                        </aside>
                        <div className="flex-1 min-w-0">{contenu}</div>
                    </div>
                </AnchorSectionProvider>
            ) : (
                contenu
            )}
        </div>
    );
}
