import React from "react";
import { BarChart3, Users, Vote } from "lucide-react";
import {WireBox, WireLabel} from "@/app/(ui)/component-library/template/debug/wireframe/wire-frame.utils";
import { AnchorMenuLib } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-menu-lib";
import { AnchorNavLib } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-nav-lib";
import { AnchorSectionProvider } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-section-provider";
import { AnchorSection } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";

const DEMO_NAV_SECTIONS: AnchorSection[] = [
    { id: "demo-demographie", label: "Démographie", icon: Users },
    { id: "demo-votes", label: "Votes", icon: Vote },
    { id: "demo-activite", label: "Activité", icon: BarChart3 },
];

// Rendu réel de la nav : la première section est active (pas de cible à faire défiler ici).
const AnchorNavDemo = () => (
    <div className="w-52">
        <AnchorSectionProvider initialId={DEMO_NAV_SECTIONS[0]?.id}>
            <AnchorNavLib sections={DEMO_NAV_SECTIONS} label="Sections" />
        </AnchorSectionProvider>
    </div>
);

const DEMO_MENU_SECTIONS: AnchorSection[] = [
    { id: "menu-demographie", label: "Démographie", icon: Users },
    {
        id: "menu-votes",
        label: "Votes",
        icon: Vote,
        children: [
            { id: "menu-votes-groupes", label: "Par groupe" },
            { id: "menu-votes-mois", label: "Mois par mois" },
        ],
    },
];

// Forcé visible sur grand écran, où il est normalement masqué.
const AnchorMenuDemo = () => (
    <div className="w-full max-w-sm">
        <AnchorSectionProvider initialId="menu-votes-groupes">
            <AnchorMenuLib sections={DEMO_MENU_SECTIONS} className="xl:block static" />
        </AnchorSectionProvider>
    </div>
);

const WireframeAnchorLayoutFixHeader = () => (
    <div className="w-full border border-main rounded-lg overflow-hidden" style={{ borderStyle: "dashed" }}>
        <div className="px-4 py-3 border-b border-main" style={{ borderStyle: "dashed", backgroundColor: "var(--lana-surface-2)" }}>
            <WireLabel>header (custom) ou PageHeaderLib</WireLabel>
        </div>
        <div className="flex gap-0">
            <div className="w-44 shrink-0 border-r border-main p-3" style={{ borderStyle: "dashed", backgroundColor: "var(--lana-surface-2)" }}>
                <WireLabel>AnchorNavLib</WireLabel>
            </div>
            <div className="flex-1 p-4 flex flex-col gap-3">
                <WireBox label="fixedBar (ex. barre de recherche / filtres)" height="h-10" />
                <WireBox label="children" height="h-20" />
            </div>
        </div>
    </div>
);


//Wireframes
const WireframeAnchorLayout = () => (
    <div className="w-full border border-main rounded-lg overflow-hidden" style={{ borderStyle: "dashed" }}>
        {/* PageHeader */}
        <div className="px-4 py-3 border-b border-main" style={{ borderStyle: "dashed", backgroundColor: "var(--lana-surface-2)" }}>
            <div className="flex items-center gap-2">
                <WireLabel>PageHeaderLib</WireLabel>
                <div className="h-4 w-32 rounded" style={{ backgroundColor: "var(--lana-surface-3)" }} />
            </div>
            <div className="h-2 w-48 rounded mt-1.5" style={{ backgroundColor: "var(--lana-surface-3)" }} />
        </div>

        {/* Layout body */}
        <div className="flex gap-0">
            {/* Aside nav */}
            <div className="w-44 shrink-0 border-r border-main p-3 flex flex-col gap-2" style={{ borderStyle: "dashed", backgroundColor: "var(--lana-surface-2)" }}>
                <WireLabel>AnchorNavLib</WireLabel>
                {["Section 1", "Section 2", "Section 3"].map((s, i) => (
                    <div
                        key={i}
                        className="flex items-center gap-2 px-2 py-1.5 rounded text-xs"
                        style={{
                            backgroundColor: i === 0 ? "var(--lana-surface-3)" : "transparent",
                            color: i === 0 ? "var(--lana-accent)" : "var(--lana-subtitle-accent)",
                        }}
                    >
                        <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: i === 0 ? "var(--lana-accent)" : "var(--lana-surface-3)" }} />
                        {s}
                    </div>
                ))}
            </div>

            {/* Main content */}
            <div className="flex-1 p-4 flex flex-col gap-4">
                <WireLabel>children (page.tsx)</WireLabel>
                {[1, 2].map((i) => (
                    <div key={i} className="border border-main rounded p-3 flex flex-col gap-2" style={{ borderStyle: "dashed" }}>
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded" style={{ backgroundColor: "var(--lana-surface-3)" }} />
                            <div className="h-3 w-24 rounded" style={{ backgroundColor: "var(--lana-surface-3)" }} />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <WireBox label="Block" height="h-10" />
                            <WireBox label="Block" height="h-10" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const WireframeAnchorSectionBlock = () => (
    <div className="w-full border border-main rounded-lg overflow-hidden" style={{ borderStyle: "dashed" }}>
        <div id="section-anchor" className="p-4 flex flex-col gap-3">
            {/* Header */}
            <div className="flex items-start gap-3 pb-3 border-b border-main" style={{ borderStyle: "dashed" }}>
                <div className="w-9 h-9 rounded-lg shrink-0 flex items-center justify-center" style={{ backgroundColor: "var(--lana-surface-3)" }}>
                    <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: "var(--lana-accent)" }} />
                </div>
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                        <WireLabel>id=&quot;section-id&quot;</WireLabel>
                        <div className="h-3 w-28 rounded" style={{ backgroundColor: "var(--lana-surface-3)" }} />
                    </div>
                    <div className="h-2 w-40 rounded" style={{ backgroundColor: "var(--lana-surface-3)" }} />
                </div>
            </div>

            {/* Grid */}
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 mb-1">
                    <WireLabel>cols=4</WireLabel>
                </div>
                <div className="grid grid-cols-4 gap-2">
                    <WireBox label="colSpan=1" height="h-12" />
                    <WireBox label="colSpan=1" height="h-12" />
                    <div className="col-span-2">
                        <WireBox label="colSpan=2" height="h-12" />
                    </div>
                    <div className="col-span-4">
                        <WireBox label="colSpan=4" height="h-10" />
                    </div>
                </div>
            </div>
        </div>
    </div>
);




const CODE_ANCHOR_LAYOUT = `
"use client";

import { AnchorLayout } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-layout";
import { STATISTICS_SECTIONS } from "./sections.config";

export default function StatisticsLayout({ children }: { children: React.ReactNode }) {
    return (
        <AnchorLayout
            title="Statistiques"
            subtitle="Découvrez les données clés..."
            sections={STATISTICS_SECTIONS}
        >
            {children}
        </AnchorLayout>
    );
}`;

const CODE_ANCHOR_SECTION_BLOCK = `
<AnchorSectionBlock
    id="demographie"
    title="Profil démographique"
    description="Âge, genre, représentation régionale."
    icon={Users}
    cols={4}
>
    {/* blocks ici */}
</AnchorSectionBlock>`;

const CODE_ANCHOR_NAV = `
<AnchorSectionProvider initialId={sections[0].id}>
    <AnchorNavLib sections={sections} label="Sections" />
</AnchorSectionProvider>`;

const CODE_ANCHOR_MENU = `
<AnchorLayout sections={sections} mobileMenu>
    {children}
</AnchorLayout>`;

const CODE_ANCHOR_LAYOUT_FIX_HEADER = `
<AnchorLayoutFixHeader
    header={<MonHeader />}
    fixedBar={<FilterBarLib ... />}
    sections={SECTIONS}
>
    {children}
</AnchorLayoutFixHeader>`;

//Section export
export const getAnchorSectionLibSections = () => [
    {
        title: "AnchorLayoutLib — Structure globale",
        description: "Layout générique avec header pleine largeur, navigation ancre sticky à gauche et zone de contenu principale.",
        code: CODE_ANCHOR_LAYOUT,
        component: <WireframeAnchorLayout />,
    },
    {
        title: "AnchorSectionBlockLib — Bloc de section",
        description: "Wrapper de section avec ancre HTML, header icône + titre + description, et grille responsive à N colonnes.",
        code: CODE_ANCHOR_SECTION_BLOCK,
        component: <WireframeAnchorSectionBlock />,
    },
    {
        title: "AnchorNavLib — Navigation par ancres",
        description: "Rendu réel. Sur une page, la section visible devient active au défilement et un clic fait défiler jusqu'à la section. Doit être dans un AnchorSectionProvider (fourni par les layouts).",
        code: CODE_ANCHOR_NAV,
        component: <AnchorNavDemo />,
    },
    {
        title: "AnchorMenuLib — Sommaire sur petit écran",
        description: "Sous xl, où la nav latérale disparaît : une barre collante dit où l'on est et ouvre le sommaire en bas d'écran. S'active avec l'option mobileMenu d'AnchorLayout.",
        code: CODE_ANCHOR_MENU,
        component: <AnchorMenuDemo />,
    },
    {
        title: "AnchorLayoutFixHeader — Variante avec header custom et barre fixe",
        description: "Comme AnchorLayout, avec un header personnalisable et une barre (fixedBar) au-dessus du contenu. Utile pour une page à en-tête riche.",
        code: CODE_ANCHOR_LAYOUT_FIX_HEADER,
        component: <WireframeAnchorLayoutFixHeader />,
    },
];