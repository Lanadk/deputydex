"use client";

import {useLegislature} from "@/app/(ui)/providers/legislature-provider";
import React, {useEffect, useId, useMemo, useState} from "react";
import Image from "next/image";
import {BaseLayout} from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import {TabSectionProvider} from "@/app/(ui)/component-library/template/sections/tab-section/tab-section-provider";
import {TabBarLib} from "@/app/(ui)/component-library/template/sections/tab-section/tab-bar-lib";
import {TabPanelLib} from "@/app/(ui)/component-library/template/sections/tab-section/tab-panel-lib";
import {ArenaBadgeCaseLib} from "@/app/(ui)/components/arena/arena-badge-case-lib";
import {ArenaBadgeRulesLib} from "@/app/(ui)/components/arena/arena-badge-rules-lib";
import {ScoreCardLib} from "@/app/(ui)/components/score/score-card-lib";
import {KpiCardLib} from "@/app/(ui)/component-library/molecules/cards/kpi-card/kpi-card-lib";
import {GroupeArenaRoof} from "@/app/(ui)/components/groups/fiche/groupe-arena-roof";
import {FicheStickyHeader} from "@/app/(ui)/components/fiche/fiche-sticky-header";
import {GroupeInfosDTO} from "@/app/domains/groupes/dto/groupe-infos.dto";
import {groupesGateway} from "@/app/(ui)/gateways/groupes/groupes.gateway";
import {GROUPE_ONGLETS} from "@/app/(ui)/(views)/(db)/groupes/[code]/config";
import {LECTURE_SCORE_GROUPE, legendeScoreGroupe, libelleRangGroupe} from "@/app/(ui)/(views)/(db)/groupes/[code]/apercu/score";
import {GroupeScoreDTO} from "@/app/domains/groupes/dto/groupe-score.dto";
import {LienAVenir} from "@/app/(ui)/components/methodologie/lien-comprendre";
import {ScoreBreakdownCardLib} from "@/app/(ui)/components/score/score-breakdown-card-lib";
import {composantesToBreakdownItems, formatRang} from "@/app/(ui)/_shared/adapter/score.adapter";
import {toBadgeCaseItems} from "@/app/(ui)/(views)/(db)/deputes/[uid]/apercu/badges";
import {GroupeBadgeDTO} from "@/app/domains/groupes/dto/groupe-badge.dto";
import {mentionSansScore} from "@/app/(ui)/(views)/(db)/deputes/[uid]/apercu/score";
import {getGroupCardTheme} from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import {SpinnerLib} from "@/app/(ui)/component-library/molecules/spinner/spinner-lib";
import { SectionBlockLoader } from "@/app/(ui)/section-engine/loader";
import {useAsyncData} from "@/app/(ui)/_shared/hook/use-async-data";
import {ErrorStateLib} from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import {useNotifications} from "@/app/(ui)/component-library/molecules/notification/notification-lib";
import {composantesDuBareme, scoreGlobalAffiche, useScoreBareme} from "@/app/(ui)/components/score/use-score-bareme";

/**
 * Fiche du groupe en carte d'arène (bord à bord en mobile), comme la fiche
 * député : identité sur le toit (couleur du groupe), score à gauche, chiffres
 * clés et badges à droite, onglets dessous. Les badges couvrent toutes les
 * législatures : ils ne suivent pas le sélecteur.
 */
export default function GroupePageClient({code}: { code: string }) {
    const {legislature, legislatures, setUnavailableLegislatureNumbers} = useLegislature();
    const {notify} = useNotifications();
    // null tant que la législature courante n'est pas chargée : ni en-tête ni
    // sections ne sont demandés d'ici là (sinon une requête part pour rien).
    const legislatureNum = legislature?.number ?? null;

    const params = useMemo(() => ({ code, legislature: legislatureNum }), [code, legislatureNum]);

    const infos = useAsyncData<GroupeInfosDTO>(
        legislatureNum === null ? null : () => groupesGateway.getGroupeInfos(code, legislatureNum),
        `${code}|${legislatureNum}`
    );

    // Un code de groupe (ex: "RE") n'existe pas forcément sous ce nom dans
    // toutes les législatures (ex: devenu "EPR" en 17e) — pas de mapping
    // fiable entre les deux, donc on grise plutôt les législatures où ce
    // code n'a pas existé dans le sélecteur global.
    useEffect(() => {
        // Liste des législatures pas encore chargée : rien à griser, et la
        // requête serait refaite dès son arrivée.
        if (legislatures.length === 0) return;
        let cancelled = false;

        groupesGateway.getGroupeLegislatures(code)
            .then(availableNumbers => {
                if (cancelled) return;
                const available = new Set(availableNumbers);
                const unavailable = new Set(
                    legislatures.map(l => l.number).filter(n => !available.has(n))
                );
                setUnavailableLegislatureNumbers(unavailable);
            })
            .catch(() => {
                // Non bloquant : la page s'affiche, seul le grisage du sélecteur manque.
                if (!cancelled) notify({ message: "Les législatures où ce groupe a existé n'ont pas pu être vérifiées.", variant: "warning" });
            });

        return () => {
            cancelled = true;
            setUnavailableLegislatureNumbers(new Set());
        };
    }, [code, legislatures, setUnavailableLegislatureNumbers, notify]);

    const groupe = infos.data;
    const scoreData = useAsyncData<GroupeScoreDTO>(
        legislatureNum === null ? null : () => groupesGateway.getGroupeScore(code, legislatureNum),
        `${code}|${legislatureNum}`
    );
    const score = scoreData.data;
    const badges = useAsyncData<GroupeBadgeDTO[]>(() => groupesGateway.getGroupeBadges(code), code);
    const scoreBareme = useScoreBareme(legislatureNum);
    const global = scoreGlobalAffiche(scoreBareme, score, (scores) => scores.groupes.get(code));
    const perso = scoreBareme.personnalise;
    const erreurScore = scoreData.error ? scoreData.retry : perso && scoreBareme.bareme.error ? scoreBareme.bareme.retry : null;
    const [detailsOuvert, setDetailsOuvert] = useState(false);
    const detailsId = useId();

    const roof = infos.error
        ? <ErrorStateLib message="Impossible de charger les informations du groupe pour le moment." onRetry={infos.retry}/>
        : groupe ? <GroupeArenaRoof groupeInfos={groupe}/> : <SpinnerLib/>;

    return (
        <TabSectionProvider ids={GROUPE_ONGLETS.map((o) => o.id)}>
            <BaseLayout bleedOnMobile>
                <ArenaBadgeCaseLib
                    title={groupe?.groupeLabel ?? "Fiche du groupe"}
                    className="fiche-arena-page"
                    frame={{ roofColor: groupe ? getGroupCardTheme(groupe.groupeCode).badgeBg : undefined, roof, emblem: "inline", studs: false }}
                    showProgress={false}
                    badges={toBadgeCaseItems(badges.data ?? [])}
                    badgesRules={<ArenaBadgeRulesLib badges={toBadgeCaseItems(badges.data ?? [])}/>}
                    emptyLabel={badges.error ? "Impossible de charger les badges pour le moment." : badges.data ? undefined : "Chargement des badges…"}
                    badgeSize={44}
                    score={erreurScore ? (
                        <ErrorStateLib message="Impossible de charger le score pour le moment." onRetry={erreurScore}/>
                    ) : (
                        <ScoreCardLib
                            bare
                            title="Score"
                            badge={perso ? "Votre barème" : undefined}
                            score={global?.score ?? null}
                            verdict={global ? mentionSansScore(global.score) : undefined}
                            caption={global ? legendeScoreGroupe(global.score, perso) : undefined}
                            classement={{
                                label: global ? libelleRangGroupe(formatRang(global.rang, global.effectif)) : null,
                                href: `/classement?vue=groupes&focus=${encodeURIComponent(code)}`,
                            }}
                            onToggleDetails={() => setDetailsOuvert((o) => !o)}
                            detailsOpen={detailsOuvert}
                            detailsId={detailsId}
                        />
                    )}
                    scoreDetailsId={detailsId}
                    scoreDetailsTitle="Classement par thème"
                    scoreDetailsAction={<LienAVenir id="un-groupe-score-du-groupe-par-theme" />}
                    scoreDetails={detailsOuvert ? (score ? (
                        <ScoreBreakdownCardLib
                            bare
                            compact
                            items={composantesToBreakdownItems(composantesDuBareme(scoreBareme, score.composantes))}
                            footer={LECTURE_SCORE_GROUPE}
                        />
                    ) : <SpinnerLib/>) : undefined}
                    highlights={
                        groupe ? (
                            <div className="grid h-full grid-cols-3 gap-3 items-stretch">
                                <a href={`/groupes/${groupe.groupeCode}/deputes`} className="block">
                                    <KpiCardLib size="sm" kpiValue={groupe.groupeCountMembers} kpiLabel="membres"/>
                                </a>
                                <KpiCardLib size="sm" kpiValue={`${groupe.groupeRank}e`} kpiLabel="rang (nombre de membres)"/>
                                <KpiCardLib size="sm" kpiValue={`${groupe.groupeSeatsSharePercent}%`} kpiLabel="de l'hémicycle"/>
                            </div>
                        ) : <SpinnerLib/>
                    }
                    details={
                        <div className="flex flex-col gap-6">
                            <FicheStickyHeader
                                nom={groupe?.groupeLabel ?? ""}
                                image={groupe?.groupeImg ? <Image src={groupe.groupeImg} alt="" fill sizes="36px" className="object-contain p-0.5"/> : null}
                            >
                                <TabBarLib sections={GROUPE_ONGLETS} label="Fiche du groupe"/>
                            </FicheStickyHeader>
                            {legislatureNum === null ? (
                                <div className="flex items-center justify-center h-64"><SpinnerLib/></div>
                            ) : GROUPE_ONGLETS.map((onglet) => (
                                // Un onglet par thème ; ses sections (sous-thèmes) dans la nav latérale du panneau.
                                <TabPanelLib key={onglet.id} id={onglet.id} sections={onglet.sections} navLabel={onglet.label}>
                                    {onglet.sections.map((section) => (
                                        <SectionBlockLoader key={section.id} section={section} params={params}/>
                                    ))}
                                </TabPanelLib>
                            ))}
                        </div>
                    }
                />
            </BaseLayout>
        </TabSectionProvider>
    );
}
