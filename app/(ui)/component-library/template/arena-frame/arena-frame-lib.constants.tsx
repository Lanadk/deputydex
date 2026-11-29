"use client"

import { ArenaFrameLib, ArenaFrameZoneLib } from "@/app/(ui)/component-library/template/arena-frame/arena-frame-lib";
import { ScoreCardLib } from "@/app/(ui)/component-library/molecules/cards/score-card/score-card-lib";
import { KpiCardLib } from "@/app/(ui)/component-library/molecules/cards/kpi-card/kpi-card-lib";

// Le cadre seul, avec d'autres contenus que des badges. Son usage principal :
// l'étui à badges (organisme ArenaBadgeCase).

export const ARENA_FRAME_CODE = `<ArenaFrameLib title="Chiffres du groupe">
    <ArenaFrameZoneLib title="Effectif">…</ArenaFrameZoneLib>
    <ArenaFrameZoneLib title="Présence">…</ArenaFrameZoneLib>
</ArenaFrameLib>`;

export const ARENA_FRAME_ASIDE_CODE = `<ArenaFrameLib title="Centre du groupe" tone="centre" aside headerAside={<span>Aperçu</span>}>
    <ArenaFrameZoneLib centered>{/* colonne étroite à gauche */}<ScoreCardLib bare … /></ArenaFrameZoneLib>
    <ArenaFrameZoneLib title="En bref">{/* à droite */}…</ArenaFrameZoneLib>
    <ArenaFrameZoneLib fullWidth>{/* dessous, toute la largeur */}…</ArenaFrameZoneLib>
</ArenaFrameLib>`;

export const ARENA_FRAME_COMING_SOON_CODE = `<ArenaFrameZoneLib comingSoon={{ blur: 3 }}>…</ArenaFrameZoneLib>`;

const texte = (t: string) => <p className="m-0 text-sm" style={{ color: 'var(--text-muted)' }}>{t}</p>;

export const getArenaFrameSections = () => [
    {
        title: "Cadre d'arène : zones empilées, contenu libre",
        code: ARENA_FRAME_CODE,
        component: (
            <ArenaFrameLib title="Chiffres du groupe">
                <ArenaFrameZoneLib title="Effectif">
                    <KpiCardLib kpiValue="123" kpiLabel="membres" />
                </ArenaFrameZoneLib>
                <ArenaFrameZoneLib title="Présence">
                    {texte("Taux de présence de ses membres sur la législature.")}
                </ArenaFrameZoneLib>
            </ArenaFrameLib>
        ),
    },
    {
        title: "Ton « centre » (toit bleu clair), colonne étroite à gauche (`aside`), zone pleine largeur dessous",
        code: ARENA_FRAME_ASIDE_CODE,
        component: (
            <ArenaFrameLib title="Centre du groupe" tone="centre" aside headerAside={<span className="text-xs font-semibold">Aperçu</span>}>
                <ArenaFrameZoneLib centered>
                    <ScoreCardLib bare title="Score" score={65} verdict="Actif" caption="Mieux que 55 % des groupes" />
                </ArenaFrameZoneLib>
                <ArenaFrameZoneLib title="En bref">
                    {texte("Une zone à droite de la colonne étroite : n'importe quel contenu.")}
                </ArenaFrameZoneLib>
                <ArenaFrameZoneLib fullWidth>
                    {texte("Une zone sur toute la largeur, sous les deux autres.")}
                </ArenaFrameZoneLib>
            </ArenaFrameLib>
        ),
    },
    {
        title: "Zone à venir : contenu flouté (`comingSoon`), le cadre reste net",
        code: ARENA_FRAME_COMING_SOON_CODE,
        component: (
            <ArenaFrameLib title="Arène">
                <ArenaFrameZoneLib title="Classement" comingSoon={{ blur: 3 }}>
                    {texte("Le classement des groupes arrive bientôt.")}
                </ArenaFrameZoneLib>
            </ArenaFrameLib>
        ),
    },
];
