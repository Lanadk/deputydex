"use client";

import React, { useMemo } from "react";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { SpinnerLib } from "@/app/(ui)/component-library/molecules/spinner/spinner-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import {
    computeProfilAchievements,
    computeProfilAxes,
    computeProfilScore,
    sortHighlightedContributions,
} from "@/app/domains/deputes/profil/depute-profil-score";
import { ProfilHero } from "@/app/(ui)/components/deputy/profil/profil-hero";
import { ProfilFrame } from "@/app/(ui)/components/deputy/profil/profil-frame";
import { ProfilAxes, ProfilSummary } from "@/app/(ui)/components/deputy/profil/profil-axes";
import { ProfilBadges } from "@/app/(ui)/components/deputy/profil/profil-badges";
import { ProfilDossiers, ProfilRecentVotes } from "@/app/(ui)/components/deputy/profil/profil-activity";

/** Nombre de dossiers mis en avant. */
const HIGHLIGHTED_DOSSIERS = 5;
/** Nombre de derniers votes affichés. */
const RECENT_VOTES = 6;

async function loadProfil(uid: string, legislature: number) {
    const [identity, voteStats, amendementStats, contributions, legislatures, indicateurs] = await Promise.all([
        deputesGateway.getDeputeIdentity(uid, legislature),
        deputesGateway.getDeputeVoteStats(uid, legislature),
        deputesGateway.getDeputeAmendementStats(uid, legislature),
        deputesGateway.getDeputeDossierContributions(uid, legislature),
        deputesGateway.getDeputeLegislatures(uid),
        // Badges de rang seulement : sans ces indicateurs, ils restent non obtenus, le profil s'affiche.
        deputesGateway.getDeputesIndicateurs(legislature).catch(() => []),
    ]);
    const seance = { depute: indicateurs.find((i) => i.uid === uid) ?? null, legislature: indicateurs };
    return { identity, voteStats, amendementStats, contributions, legislatures, seance };
}

/** POC : profil de député façon « fiche de joueur » (score, axes, badges). */
export default function ProfilPageClient({ uid }: { uid: string }) {
    const { legislature } = useLegislature();
    const legislatureNum = legislature?.number ?? null;
    const key = `${uid}|${legislatureNum}`;

    const profil = useAsyncData(legislatureNum === null ? null : () => loadProfil(uid, legislatureNum), key);
    const votes = useAsyncData(
        legislatureNum === null ? null : () => deputesGateway.getDeputeRecentVotes(uid, legislatureNum),
        key,
    );

    const computed = useMemo(() => {
        if (!profil.data) return null;
        // Les législatures où il a siégé, jusqu'à celle affichée (l'expérience d'alors).
        const legislatures = profil.data.legislatures.filter((l) => legislatureNum === null || l <= legislatureNum);
        const input = { ...profil.data, legislatures };
        const axes = computeProfilAxes(input);
        return {
            axes,
            score: computeProfilScore(axes),
            achievements: computeProfilAchievements(input),
            dossiers: sortHighlightedContributions(profil.data.contributions).slice(0, HIGHLIGHTED_DOSSIERS),
        };
    }, [profil.data, legislatureNum]);

    if (profil.error) {
        return <ErrorStateLib message="Impossible de charger le profil de ce député pour le moment." onRetry={profil.retry} />;
    }
    if (!profil.data || !computed) {
        return <div className="flex items-center justify-center h-64"><SpinnerLib /></div>;
    }

    const earned = computed.achievements.filter((a) => a.earned).length;

    return (
        <div className="profil-page">
            <ProfilHero
                identity={profil.data.identity}
                score={computed.score}
                earnedCount={earned}
                achievementCount={computed.achievements.length}
            />

            <ProfilFrame title="Résumé du profil">
                <ProfilSummary axes={computed.axes} />
                <ProfilAxes axes={computed.axes} />
                <p className="profil-note">
                    Prototype : scores et seuils provisoires, calculés à partir des votes, amendements et dossiers de la législature.
                </p>
            </ProfilFrame>

            <ProfilFrame title="Badges" aside={`${earned} / ${computed.achievements.length} obtenus`}>
                <ProfilBadges achievements={computed.achievements} />
            </ProfilFrame>

            <div className="profil-columns">
                <ProfilFrame title="Derniers votes">
                    {votes.error
                        ? <ErrorStateLib message="Impossible de charger les derniers votes." onRetry={votes.retry} />
                        : votes.data
                            ? <ProfilRecentVotes votes={votes.data.slice(0, RECENT_VOTES)} />
                            : <div className="flex justify-center py-8"><SpinnerLib /></div>}
                </ProfilFrame>

                <ProfilFrame title="Dossiers phares">
                    <ProfilDossiers contributions={computed.dossiers} />
                </ProfilFrame>
            </div>
        </div>
    );
}
