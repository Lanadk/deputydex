"use client"

import { ArenaFrameLib, ArenaFrameZoneLib } from "@/app/(ui)/component-library/template/arena-frame/arena-frame-lib";
import { WireBox, WireLabel } from "@/app/(ui)/component-library/template/debug/wireframe/wire-frame.utils";

/*
 * Le vrai cadre, des emplacements vides dans ses zones (wireframe, comme les
 * autres templates) : on voit ce que le cadre offre, pas un contenu. Usage
 * réel : l'étui à badges (organisme ArenaBadgeCase).
 */

const CODE_ZONES = `<ArenaFrameLib title="Titre du cadre">
    <ArenaFrameZoneLib title="Titre de zone (facultatif)">{children}</ArenaFrameZoneLib>
    <ArenaFrameZoneLib>{children}</ArenaFrameZoneLib>
</ArenaFrameLib>`;

const CODE_ASIDE = `<ArenaFrameLib title="Titre du cadre" tone="centre" aside headerAside={…}>
    <ArenaFrameZoneLib centered>{/* colonne étroite, 210 à 260 px */}</ArenaFrameZoneLib>
    <ArenaFrameZoneLib title="…">{/* à sa droite */}</ArenaFrameZoneLib>
    <ArenaFrameZoneLib fullWidth>{/* dessous, toute la largeur */}</ArenaFrameZoneLib>
</ArenaFrameLib>`;

const CODE_ROOF = `<ArenaFrameLib title="…" roofColor="var(--chart-1)" emblem="inline" studs={false} roof={…}>
    <ArenaFrameZoneLib>{children}</ArenaFrameZoneLib>
</ArenaFrameLib>`;

const CODE_COMING_SOON = `<ArenaFrameZoneLib title="…" comingSoon={{ blur: 3 }}>{children}</ArenaFrameZoneLib>`;

export const getArenaFrameSections = () => [
    {
        title: "Zones empilées",
        description: "Toit (tone « arene », rouge, par défaut) portant le titre et le médaillon, zones à bordure bleue empilées, socle. Chaque zone a un titre facultatif ; son contenu prend la hauteur restante.",
        code: CODE_ZONES,
        component: (
            <ArenaFrameLib title="title">
                <ArenaFrameZoneLib title="ArenaFrameZoneLib · title">
                    <WireBox label="children" height="h-16" />
                </ArenaFrameZoneLib>
                <ArenaFrameZoneLib>
                    <WireBox label="children (zone sans titre)" height="h-16" />
                </ArenaFrameZoneLib>
            </ArenaFrameLib>
        ),
    },
    {
        title: "Colonne étroite à gauche (`aside`), zone pleine largeur dessous, ton « centre »",
        description: "aside : la première zone en colonne étroite à gauche, la suivante à sa droite ; fullWidth : la zone passe dessous. headerAside : contenu sur le toit, à droite du titre. Sous 640 px de cadre, tout s'empile.",
        code: CODE_ASIDE,
        component: (
            <ArenaFrameLib title="title · tone=centre" tone="centre" aside headerAside={<WireLabel>headerAside</WireLabel>}>
                <ArenaFrameZoneLib centered>
                    <WireBox label="zone centered · 210–260 px" height="h-28" className="w-full" />
                </ArenaFrameZoneLib>
                <ArenaFrameZoneLib title="zone principale">
                    <WireBox label="children" height="h-full min-h-16" />
                </ArenaFrameZoneLib>
                <ArenaFrameZoneLib fullWidth>
                    <WireBox label="zone fullWidth" height="h-12" />
                </ArenaFrameZoneLib>
            </ArenaFrameLib>
        ),
    },
    {
        title: "Toit sur mesure : couleur libre, contenu libre, médaillon dans le toit, sans plots",
        description: "roofColor : couleur du toit (ex. celle d'un groupe), texte en blanc. roof : contenu du toit à la place du titre. emblem=\"inline\" : médaillon dans le toit, rien ne dépasse au-dessus (le cadre peut toucher le haut de la page). studs={false} : pas de plots dans les coins des zones.",
        code: CODE_ROOF,
        component: (
            <ArenaFrameLib title="title" roofColor="var(--chart-1)" emblem="inline" studs={false} roof={<WireLabel>roof</WireLabel>}>
                <ArenaFrameZoneLib>
                    <WireBox label="children" height="h-16" />
                </ArenaFrameZoneLib>
            </ArenaFrameLib>
        ),
    },
    {
        title: "Zone à venir (`comingSoon`)",
        description: "Le contenu de la zone est flouté sous « Disponible bientôt » ; le cadre et le titre de la zone restent nets.",
        code: CODE_COMING_SOON,
        component: (
            <ArenaFrameLib title="title">
                <ArenaFrameZoneLib title="zone · comingSoon" comingSoon={{ blur: 3 }}>
                    <WireBox label="children" height="h-16" />
                </ArenaFrameZoneLib>
            </ArenaFrameLib>
        ),
    },
];
