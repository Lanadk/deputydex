"use client";

import React from "react";
import type { DeputeCardData, GroupCardData } from "@/app/(ui)/section-engine/blocks/card/card-config.types";
import type { CardRenderers } from "@/app/(ui)/section-engine/blocks/card/card-renderer.types";
import { KpiBarCardLib } from "@/app/(ui)/component-library/molecules/cards/kpi-bar-card/kpi-bar-card-lib";
import { KpiCardLib } from "@/app/(ui)/component-library/molecules/cards/kpi-card/kpi-card-lib";
import { SummaryListCardLib } from "@/app/(ui)/component-library/molecules/cards/summary-list-card/summary-list-card";
import { ArenaBadgeCaseLib } from "@/app/(ui)/components/arena/arena-badge-case-lib";
import { DeputeMiniCard } from "@/app/(ui)/components/deputes/depute-mini-card";
import { GroupCard } from "@/app/(ui)/components/groups/group-card";
import { ScoreBreakdownCardLib } from "@/app/(ui)/components/score/score-breakdown-card-lib";
import { ScoreCardLib } from "@/app/(ui)/components/score/score-card-lib";
import { getCanonicalGroupTheme } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";

/**
 * Largeur commune imposée à chaque `GroupCard` — sinon chacune garde la largeur de son contenu (photo, libellé...) et deux cartes voisines n'ont aucune raison de faire la même taille.
 * La carte s'étire sur toute cette largeur (`items-stretch`) : centrée (`items-center`), elle reprenait la largeur de son libellé, et la carte au libellé le plus long était plus large que sa voisine.
 */
function GroupCardWithCaption({ data }: { data: GroupCardData }) {
    return (
        <div className="flex w-56 shrink-0 flex-col items-stretch gap-2">
            <GroupCard
                code={data.code}
                libelle={data.libelle}
                nbMembers={data.nbMembers}
                president={data.president}
                sexPresidentType={data.sexPresidentType}
                position={data.position}
                href={data.href}
                image={data.image}
                theme={getCanonicalGroupTheme(data.code)}
            />
            {data.caption && (
                <span className="text-center text-sm font-semibold text-subtitle-accent">{data.caption}</span>
            )}
        </div>
    );
}

/** Pendant de `GroupCardWithCaption` pour un `DeputeMiniCard` — même largeur imposée (carte étirée), même principe de légende. */
function DeputeCardWithCaption({ data }: { data: DeputeCardData }) {
    return (
        <div className="flex w-56 shrink-0 flex-col items-stretch gap-2">
            <DeputeMiniCard
                uid={data.uid}
                fullName={data.fullName}
                groupeCode={data.groupeCode}
                age={data.age}
                image={data.image}
                href={data.href}
                theme={getCanonicalGroupTheme(data.groupeCode)}
            />
            {data.caption && (
                <span className="text-center text-sm font-semibold text-subtitle-accent">{data.caption}</span>
            )}
        </div>
    );
}

/** Les cartes du site : le rendu de chaque `displayType`. En oublier un ne compile pas. */
export const SITE_CARDS: CardRenderers = {
    "kpi-card": ({ data }) => <KpiCardLib kpiValue={data.value} kpiLabel={data.label} />,
    "kpi-bar-card": ({ data }) => (
        <KpiBarCardLib
            title={data.title}
            items={data.items}
            maxValue={data.maxValue}
            footer={data.footer}
            showFooterDivider={data.showFooterDivider}
        />
    ),
    "summary-list-card": ({ data }) => <SummaryListCardLib title={data.title} items={data.items} />,
    "group-card": ({ data }) => (
        <div className="flex justify-center">
            <GroupCardWithCaption data={data} />
        </div>
    ),
    "group-card-pair": ({ data }) => (
        <div className="flex flex-wrap justify-center gap-6">
            {data.cards.map((c) => (
                <GroupCardWithCaption key={c.code} data={c} />
            ))}
        </div>
    ),
    "depute-card": ({ data }) => (
        <div className="flex justify-center">
            <DeputeCardWithCaption data={data} />
        </div>
    ),
    "depute-card-pair": ({ data }) => (
        <div className="flex flex-wrap justify-center gap-6">
            {data.cards.map((c) => (
                <DeputeCardWithCaption key={c.uid} data={c} />
            ))}
        </div>
    ),
    "score-card": ({ data }) => (
        <ScoreCardLib
            title={data.title}
            score={data.score}
            max={data.max}
            verdict={data.verdict}
            caption={data.caption}
            badge={data.badge}
            badges={data.badges}
        />
    ),
    "score-breakdown-card": ({ data }) => <ScoreBreakdownCardLib title={data.title} items={data.items} footer={data.footer} />,
    "arena-badge-case": ({ data: { score, details, ...arena } }) => (
        <ArenaBadgeCaseLib
            title={arena.title}
            badges={arena.badges}
            badgeSize={arena.badgeSize}
            showLabels={arena.showLabels}
            comingSoon={arena.comingSoon}
            tone={arena.tone}
            score={score && (
                <ScoreCardLib
                    bare
                    title={score.title}
                    score={score.score}
                    max={score.max}
                    verdict={score.verdict}
                    caption={score.caption}
                    badge={score.badge}
                />
            )}
            details={details && (
                <ScoreBreakdownCardLib bare title={details.title} items={details.items} footer={details.footer} />
            )}
        />
    ),
};
