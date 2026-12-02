import React from "react";
import { WireBox, WireLabel } from "@/app/(ui)/component-library/template/debug/wireframe/wire-frame.utils";

/*
 * Wireframe plutôt que rendu réel : BaseLayout prend toute la hauteur de
 * l'écran (`min-h-screen`), il déborderait du cadre de la démo.
 */
const WireframeBaseLayout = () => (
    <div className="w-full border border-main rounded-lg p-2" style={{ borderStyle: "dashed", backgroundColor: "var(--surface-2)" }}>
        <div className="mb-2"><WireLabel>BaseLayout · min-h-screen, fond de page</WireLabel></div>
        <div className="mx-auto max-w-2xl border border-main rounded p-4 flex flex-col gap-3" style={{ borderStyle: "dashed" }}>
            <WireLabel>max-w-screen-2xl · marges responsives (px-4 → px-8)</WireLabel>
            <WireBox label="PageHeaderLib" height="h-10" />
            <WireBox label="children" height="h-24" />
        </div>
    </div>
);

const CODE_BASE_LAYOUT = `<BaseLayout>
    <PageHeaderLib title="Groupes" subtitle="Les groupes parlementaires" />
    {/* contenu de la page */}
</BaseLayout>`;

const WireframeBleedOnMobile = () => (
    <div className="grid w-full grid-cols-[1fr_2fr] gap-4">
        <div className="flex flex-col gap-2">
            <WireLabel>Mobile · bord à bord</WireLabel>
            <div className="border border-main rounded flex flex-col" style={{ borderStyle: "dashed", backgroundColor: "var(--surface-2)" }}>
                <WireBox label="Carte d'arène, pleine largeur" height="h-28" />
            </div>
        </div>
        <div className="flex flex-col gap-2">
            <WireLabel>Desktop · marges habituelles</WireLabel>
            <div className="border border-main rounded p-4" style={{ borderStyle: "dashed", backgroundColor: "var(--surface-2)" }}>
                <WireBox label="Carte d'arène" height="h-20" />
            </div>
        </div>
    </div>
);

const CODE_BLEED_ON_MOBILE = `<BaseLayout bleedOnMobile>
    <ArenaBadgeCaseLib className="fiche-arena-page" … />
</BaseLayout>`;

export const getBaseLayoutSections = () => [
    {
        title: "Structure",
        description: "Conteneur de page : fond, largeur maximale centrée et marges responsives. Utilisé par les pages de vue (groupes, scrutins, statistiques…) et par AnchorLayout.",
        code: CODE_BASE_LAYOUT,
        component: <WireframeBaseLayout />,
    },
    {
        title: "Bord à bord en mobile (bleedOnMobile)",
        description: "Sans marges sous `sm`, pour un contenu qui doit occuper tout l'écran du téléphone (ex. fiches député et groupe en carte d'arène) ; marges habituelles au-delà.",
        code: CODE_BLEED_ON_MOBILE,
        component: <WireframeBleedOnMobile />,
    },
];
