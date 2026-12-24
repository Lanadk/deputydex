"use client";

import {AnchorSpacer} from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-spacer";
import React from "react";
import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import {AnchorSectionProvider} from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-section-provider";
import {AnchorSection} from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";
import {AnchorNavLib} from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-nav-lib";
import {AnchorMenuLib} from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-menu-lib";
import {BaseLayout} from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";

interface AnchorLayoutProps {
    /** Titre affiché dans le PageHeaderLib */
    title?: string;
    /** Sous-titre affiché dans le PageHeaderLib */
    subtitle?: string;
    /** Header custom */
    header?: React.ReactNode;
    /** Sections pour la nav ancre */
    sections: AnchorSection[];
    /** Label au-dessus de la nav (défaut : "Sections") */
    navLabel?: string;
    /** Sous xl, où la nav latérale disparaît : un sommaire en barre collante. */
    mobileMenu?: boolean;
    children: React.ReactNode;
}

/**
 * AnchorLayoutLib
 * Template générique : header pleine largeur + nav ancre sticky + contenu.
 *
 * Usage :
 *   <AnchorLayoutLib title="Statistiques" subtitle="..." sections={STATISTICS_SECTIONS}>
 *     {children}
 *   </AnchorLayoutLib>
 *
 *   <AnchorLayoutLib title="Profil" subtitle="..." sections={PROFIL_SECTIONS}>
 *     {children}
 *   </AnchorLayoutLib>
 */
export const AnchorLayout: React.FC<AnchorLayoutProps> = ({
                                                                    title,
                                                                    subtitle,
                                                                    sections,
                                                                    header,
                                                                    navLabel,
                                                                    mobileMenu = false,
                                                                    children,
                                                                }: AnchorLayoutProps) => {
    return (
        <AnchorSectionProvider initialId={sections[0]?.id}>
            <BaseLayout>
                {/* Header — soit custom, soit PageHeaderLib */}
                {header ?? (
                    <div className="border-b border-main pb-6 mb-8">
                        <PageHeaderLib title={title!} subtitle={subtitle!} />
                    </div>
                )}

                {mobileMenu && <AnchorMenuLib sections={sections} label={navLabel} />}

                {/* ── Two-column : nav ancre sticky + contenu ── */}
                <div className="flex gap-8 items-start">
                    <aside className="hidden xl:block w-52 shrink-0 sticky top-8 self-start max-h-[calc(100vh-4rem)] overflow-y-auto">
                        <AnchorNavLib sections={sections} label={navLabel} />
                    </aside>

                    <div className="flex-1 min-w-0">
                        {children}
                        <AnchorSpacer sections={sections} />
                    </div>
                </div>
            </BaseLayout>
        </AnchorSectionProvider>
    );
};