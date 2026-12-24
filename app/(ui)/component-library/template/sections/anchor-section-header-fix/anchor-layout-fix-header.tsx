"use client";

import {AnchorSpacer} from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-spacer";
import React from "react";
import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { AnchorSectionProvider } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-section-provider";
import { AnchorSection } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";
import { AnchorNavLib } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-nav-lib";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";

interface AnchorLayoutFixHeaderProps {
    /** Titre affiché dans le PageHeaderLib */
    title?: string;
    /** Sous-titre affiché dans le PageHeaderLib */
    subtitle?: string;
    /** Sur téléphone, sous-titre coupé à deux lignes avec « En savoir plus » (voir PageHeaderLib) */
    collapsibleSubtitle?: boolean;
    /** Header custom */
    header?: React.ReactNode;
    /** Barre sticky insérée dans le flux du contenu (sous le header, au-dessus des children) */
    fixedBar?: React.ReactNode;
    /** Sections pour la nav ancre (aside masqué si vide) */
    sections: AnchorSection[];
    /** Label au-dessus de la nav (défaut : "Sections") */
    navLabel?: string;
    children: React.ReactNode;
}

export const AnchorLayoutFixHeader: React.FC<AnchorLayoutFixHeaderProps> = ({
                                                                                 title,
                                                                                 subtitle,
                                                                                 collapsibleSubtitle = false,
                                                                                 sections,
                                                                                 header,
                                                                                 fixedBar,
                                                                                 navLabel,
                                                                                 children,
                                                                             }: AnchorLayoutFixHeaderProps) => {
    return (
        <AnchorSectionProvider initialId={sections[0]?.id}>
            <BaseLayout>
                {/* Header — soit custom, soit PageHeaderLib */}
                {header ?? (
                    <div className="border-b border-main pb-2 mb-4 sm:pb-6 sm:mb-8">
                        <PageHeaderLib title={title!} subtitle={subtitle!} collapsible={collapsibleSubtitle} />
                    </div>
                )}

                {/* ── Two-column : nav ancre sticky (si sections) + contenu ── */}
                <div className="flex gap-8 items-start">
                    {sections.length > 0 && (
                        <aside className="hidden xl:block w-52 shrink-0 sticky top-8 self-start">
                            <AnchorNavLib sections={sections} label={navLabel} />
                        </aside>
                    )}

                    <div className="flex-1 min-w-0 flex flex-col">
                        {fixedBar && (
                            <div className="border-b border-main pb-3 mb-4 sm:py-3 sm:mb-6">
                                {fixedBar}
                            </div>
                        )}
                        {children}
                        <AnchorSpacer sections={sections} />
                    </div>
                </div>
            </BaseLayout>
        </AnchorSectionProvider>
    );
};
