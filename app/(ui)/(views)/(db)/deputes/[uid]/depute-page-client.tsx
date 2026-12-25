"use client";

import React, { useId, useMemo, useState } from "react";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { DeputeIdentityDTO } from "@/app/domains/deputes/dto/depute-identity.dto";
import { ArenaBadgeCaseLib } from "@/app/(ui)/components/arena/arena-badge-case-lib";
import {ArenaBadgeRulesLib} from "@/app/(ui)/components/arena/arena-badge-rules-lib";
import { ScoreCardLib } from "@/app/(ui)/components/score/score-card-lib";
import { KpiCardLib } from "@/app/(ui)/component-library/molecules/cards/kpi-card/kpi-card-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { SpinnerLib } from "@/app/(ui)/component-library/molecules/spinner/spinner-lib";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { TabSectionProvider } from "@/app/(ui)/component-library/template/sections/tab-section/tab-section-provider";
import { TabBarLib } from "@/app/(ui)/component-library/template/sections/tab-section/tab-bar-lib";
import { TabPanelLib } from "@/app/(ui)/component-library/template/sections/tab-section/tab-panel-lib";
import { SectionBlockLoader } from "@/app/(ui)/section-engine/loader";
import { DeputeArenaRoof } from "@/app/(ui)/components/deputes/depute-arena-roof";
import { FicheStickyHeader } from "@/app/(ui)/components/fiche/fiche-sticky-header";
import { PhotoDepute } from "@/app/(ui)/components/deputes/photo-depute";
import { getCanonicalGroupCode, getGroupCardTheme } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import { DEPUTE_ONGLETS } from "@/app/(ui)/(views)/(db)/deputes/[uid]/config";
import { LienComprendre } from "@/app/(ui)/components/methodologie/lien-comprendre";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { ScoreBreakdownCardLib } from "@/app/(ui)/components/score/score-breakdown-card-lib";
import { composantesToBreakdownItems, formatRang } from "@/app/(ui)/_shared/adapter/score.adapter";
import { LECTURE_SCORE_DEPUTE, LEGENDE_PRESIDENCE, legendeScoreDepute, VERDICT_PRESIDENCE, mentionSansScore } from "@/app/(ui)/(views)/(db)/deputes/[uid]/apercu/score";
import { DeputeScoreDTO } from "@/app/domains/deputes/dto/depute-score.dto";
import { DeputeBadgeDTO } from "@/app/domains/deputes/dto/depute-badge.dto";
import { toBadgeCaseItems } from "@/app/(ui)/(views)/(db)/deputes/[uid]/apercu/badges";
import { useGriserLegislaturesDepute } from "@/app/(ui)/(views)/(db)/deputes/[uid]/use-griser-legislatures-depute";
import { composantesDuBareme, scoreGlobalAffiche, useScoreBareme } from "@/app/(ui)/components/score/use-score-bareme";

/**
 * Fiche du député en carte d'arène (bord à bord en mobile) : identité sur le
 * toit (couleur du groupe), score à gauche, chiffres clés et badges à droite,
 * onglets dessous. Les badges couvrent toutes les législatures : ils ne
 * suivent pas le sélecteur.
 */
export default function DeputePageClient({
    uid,
    initialIdentity = null,
}: {
    uid: string;
    /** Identité lue côté serveur : présente dans le HTML initial (moteurs de recherche), sans attendre le fetch client. */
    initialIdentity?: DeputeIdentityDTO | null;
}) {
    const { legislature } = useLegislature();
    // null tant que la législature courante n'est pas chargée : ni identité ni
    // sections ne sont demandées d'ici là (sinon une requête part pour rien).
    const legislatureNum = legislature?.number ?? null;
    useGriserLegislaturesDepute(uid);

    const params = useMemo(() => ({ uid, legislature: legislatureNum }), [uid, legislatureNum]);
    // L'identité serveur vaut pour sa législature seulement : si le sélecteur en désigne une autre, on la charge.
    const initialMatches = initialIdentity !== null && (legislatureNum === null || initialIdentity.legislature === legislatureNum);
    const identity = useAsyncData<DeputeIdentityDTO>(
        legislatureNum === null || initialMatches ? null : () => deputesGateway.getDeputeIdentity(uid, legislatureNum),
        `${uid}|${legislatureNum}`
    );

    const id = initialMatches ? initialIdentity : identity.data;
    const roofColor = id ? getGroupCardTheme(getCanonicalGroupCode(id.groupeCode ?? "")).badgeBg : undefined;
    const scoreData = useAsyncData<DeputeScoreDTO>(
        legislatureNum === null ? null : () => deputesGateway.getDeputeScore(uid, legislatureNum),
        `${uid}|${legislatureNum}`
    );
    const score = scoreData.data;
    const badges = useAsyncData<DeputeBadgeDTO[]>(() => deputesGateway.getDeputeBadges(uid), uid);
    const scoreBareme = useScoreBareme(legislatureNum);
    const global = scoreGlobalAffiche(scoreBareme, score, (scores) => scores.deputes.get(uid));
    const perso = scoreBareme.personnalise;
    const erreurScore = scoreData.error ? scoreData.retry : perso && scoreBareme.bareme.error ? scoreBareme.bareme.retry : null;
    const horsScorePresidence = score?.presideAssemblee === true && score.score == null;
    const [detailsOuvert, setDetailsOuvert] = useState(false);
    const detailsId = useId();

    const roof = identity.error
        ? <ErrorStateLib message="Impossible de charger les informations du député pour le moment." onRetry={identity.retry} />
        : id ? <DeputeArenaRoof identity={id} /> : <SpinnerLib />;

    return (
        <TabSectionProvider ids={DEPUTE_ONGLETS.map((o) => o.id)}>
            <BaseLayout bleedOnMobile>
                <ArenaBadgeCaseLib
                    title={id ? `${id.prenom} ${id.nom}` : "Fiche du député"}
                    className="fiche-arena-page"
                    frame={{ roofColor, roof, emblem: "inline", studs: false }}
                    showProgress={false}
                    badges={toBadgeCaseItems(badges.data ?? [])}
                    badgesRules={<ArenaBadgeRulesLib badges={toBadgeCaseItems(badges.data ?? [])}/>}
                    emptyLabel={badges.error ? "Impossible de charger les badges pour le moment." : badges.data ? undefined : "Chargement des badges…"}
                    badgeSize={44}
                    score={erreurScore ? (
                        <ErrorStateLib message="Impossible de charger le score pour le moment." onRetry={erreurScore} />
                    ) : horsScorePresidence ? (
                        <ScoreCardLib bare title="Score" score={null} verdict={VERDICT_PRESIDENCE} caption={LEGENDE_PRESIDENCE} />
                    ) : (
                        <ScoreCardLib
                            bare
                            title="Score"
                            badge={perso ? "Votre barème" : undefined}
                            score={global?.score ?? null}
                            verdict={global ? mentionSansScore(global.score) : undefined}
                            caption={global ? legendeScoreDepute(global.score, perso) : undefined}
                            classement={{
                                label: global ? formatRang(global.rang, global.effectif) : null,
                                href: `/classement?vue=deputes&focus=${encodeURIComponent(uid)}`,
                            }}
                            onToggleDetails={() => setDetailsOuvert((o) => !o)}
                            detailsOpen={detailsOuvert}
                            detailsId={detailsId}
                        />
                    )}
                    scoreDetailsId={detailsId}
                    scoreDetailsTitle={TITRES_GRAPHIQUES["score-d-activite"]}
                    scoreDetailsAction={<LienComprendre id="score-d-activite" requete={`?depute=${uid}`} />}
                    scoreDetails={detailsOuvert && !horsScorePresidence ? (score ? (
                        <ScoreBreakdownCardLib
                            bare
                            compact
                            items={composantesToBreakdownItems(composantesDuBareme(scoreBareme, score.composantes))}
                            footer={LECTURE_SCORE_DEPUTE}
                        />
                    ) : <SpinnerLib />) : undefined}
                    highlights={
                        id ? (
                            <div className="grid h-full grid-cols-2 sm:grid-cols-4 gap-3 items-stretch">
                                <KpiCardLib size="sm" kpiValue={`${id.legislature}e`} kpiLabel="législature" />
                                <KpiCardLib size="sm" kpiValue={id.professionLibelle ?? "—"} kpiLabel="profession" />
                                <KpiCardLib size="sm" kpiValue={id.professionCategorie ?? "—"} kpiLabel="catégorie" />
                                <KpiCardLib size="sm" kpiValue={id.professionFamille ?? "—"} kpiLabel="famille CSP" />
                            </div>
                        ) : <SpinnerLib />
                    }
                    details={
                        <div className="flex flex-col gap-6">
                            <FicheStickyHeader
                                nom={id ? `${id.prenom} ${id.nom}` : ""}
                                image={id ? <PhotoDepute src={id.photoUrl} nom={`${id.prenom} ${id.nom}`} alt="" fill sizes="36px" className="object-cover" /> : null}
                            >
                                <TabBarLib sections={DEPUTE_ONGLETS} label="Fiche du député" />
                            </FicheStickyHeader>
                            {legislatureNum === null ? (
                                <div className="flex items-center justify-center h-64"><SpinnerLib /></div>
                            ) : DEPUTE_ONGLETS.map((onglet) => (
                                // Un onglet par thème ; ses sections (sous-thèmes) dans la nav latérale du panneau.
                                <TabPanelLib key={onglet.id} id={onglet.id} sections={onglet.sections} navLabel={onglet.label}>
                                    {onglet.sections.map((section) => (
                                        <SectionBlockLoader key={section.id} section={section} params={params} />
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
