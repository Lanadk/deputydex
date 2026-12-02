import {
    ArenaBadgeCaseCardData,
    CardConfig,
    CardDataWrapper, DeputeCardData, DeputeCardPairData, GroupCardData, GroupCardPairData, KpiBarCardData,
    KpiCardData, ScoreBreakdownCardData, ScoreCardData, SummaryListCardData
} from "@/app/(ui)/component-library/template/sections/block-section/card-config.types";
import {ArenaBadgeCaseLib} from "@/app/(ui)/component-library/organisms/arena-badge-case/arena-badge-case-lib";
import {ScoreCardLib} from "@/app/(ui)/component-library/molecules/cards/score-card/score-card-lib";
import {ScoreBreakdownCardLib} from "@/app/(ui)/component-library/molecules/cards/score-breakdown-card/score-breakdown-card-lib";
import {assertNever} from "@/app/_shared/utils/assert-never";
import {KpiCardLib} from "@/app/(ui)/component-library/molecules/cards/kpi-card/kpi-card-lib";
import {KpiBarCardLib} from "@/app/(ui)/component-library/molecules/cards/kpi-bar-card/kpi-bar-card-lib";
import {SummaryListCardLib} from "@/app/(ui)/component-library/molecules/cards/summary-list-card/summary-list-card";
import {GroupCard} from "@/app/(ui)/components/groups/group-card";
import {DeputeMiniCard} from "@/app/(ui)/components/deputes/depute-mini-card";
import {getCanonicalGroupTheme} from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";

type BlockCardRendererProps = {
    config: CardConfig
    data: CardDataWrapper | null;
    loading: boolean;
};

/**
 * Largeur commune imposée à chaque `GroupCard` — sinon chacune garde la largeur de son contenu (photo, libellé...) et deux cartes voisines n'ont aucune raison de faire la même taille.
 * La carte s'étire sur toute cette largeur (`items-stretch`) : centrée (`items-center`), elle reprenait la largeur de son libellé, et la carte au libellé le plus long était plus large que sa voisine.
 */
function GroupCardWithCaption({data}: {data: GroupCardData}) {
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
function DeputeCardWithCaption({data}: {data: DeputeCardData}) {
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

export function BlockCardRenderer({config, data, loading}: BlockCardRendererProps) {
    if (loading) {
        return (
            <div aria-busy="true" className="min-h-32 rounded-xl bg-surface-3 animate-pulse">
                <span className="sr-only">Chargement…</span>
            </div>
        );
    }
    if (!data) return null;

    switch (config.displayType) {
        case 'kpi-card': {
            const d = data as { data: KpiCardData };
            return <KpiCardLib kpiValue={d.data.value} kpiLabel={d.data.label}/>;
        }
        case 'kpi-bar-card': {
            const d = data as { data: KpiBarCardData };
            return (
                <KpiBarCardLib
                    title={d.data.title}
                    items={d.data.items}
                    maxValue={d.data.maxValue}
                    footer={d.data.footer}
                    showFooterDivider={d.data.showFooterDivider}
                />
            );
        }
        case 'summary-list-card': {
            const d = data as { data: SummaryListCardData };
            return <SummaryListCardLib title={d.data.title} items={d.data.items}/>;
        }
        case 'group-card': {
            const d = data as { data: GroupCardData };
            return (
                <div className="flex justify-center">
                    <GroupCardWithCaption data={d.data}/>
                </div>
            );
        }
        case 'group-card-pair': {
            const d = data as { data: GroupCardPairData };
            return (
                <div className="flex flex-wrap justify-center gap-6">
                    {d.data.cards.map((c) => (
                        <GroupCardWithCaption key={c.code} data={c}/>
                    ))}
                </div>
            );
        }
        case 'depute-card': {
            const d = data as { data: DeputeCardData };
            return (
                <div className="flex justify-center">
                    <DeputeCardWithCaption data={d.data}/>
                </div>
            );
        }
        case 'score-card': {
            const d = data as { data: ScoreCardData };
            return (
                <ScoreCardLib
                    title={d.data.title}
                    score={d.data.score}
                    max={d.data.max}
                    verdict={d.data.verdict}
                    caption={d.data.caption}
                    badge={d.data.badge}
                    badges={d.data.badges}
                />
            );
        }
        case 'score-breakdown-card': {
            const d = data as { data: ScoreBreakdownCardData };
            return <ScoreBreakdownCardLib title={d.data.title} items={d.data.items} footer={d.data.footer}/>;
        }
        case 'arena-badge-case': {
            const d = data as { data: ArenaBadgeCaseCardData };
            const { score, details } = d.data;
            return (
                <ArenaBadgeCaseLib
                    title={d.data.title}
                    badges={d.data.badges}
                    badgeSize={d.data.badgeSize}
                    showLabels={d.data.showLabels}
                    comingSoon={d.data.comingSoon}
                    tone={d.data.tone}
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
                        <ScoreBreakdownCardLib bare title={details.title} items={details.items} footer={details.footer}/>
                    )}
                />
            );
        }
        case 'depute-card-pair': {
            const d = data as { data: DeputeCardPairData };
            return (
                <div className="flex flex-wrap justify-center gap-6">
                    {d.data.cards.map((c) => (
                        <DeputeCardWithCaption key={c.uid} data={c}/>
                    ))}
                </div>
            );
        }
        default:
            return assertNever(config);
    }
}