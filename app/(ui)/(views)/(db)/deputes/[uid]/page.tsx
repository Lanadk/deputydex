import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import DeputePageClient from "@/app/(ui)/(views)/(db)/deputes/[uid]/depute-page-client";
import {
    buildDeputeBreadcrumbJsonLd,
    buildDeputeJsonLd,
    buildDeputeMetadata,
    fullName,
} from "@/app/(ui)/(views)/(db)/deputes/[uid]/depute-seo";
import { buildDeputeResume } from "@/app/(ui)/(views)/(db)/deputes/[uid]/depute-resume";
import { DeputeResume } from "@/app/(ui)/(views)/(db)/deputes/[uid]/depute-resume-section";
import type { DeputeResumeData } from "@/app/(ui)/(views)/(db)/deputes/[uid]/depute-resume";
import { cachedResult } from "@/app/_shared/cache/cached-response";
import { getDeputeAmendementStatsUseCase } from "@/app/domains/deputes/use-cases/get-depute-amendement-stats.use-case";
import { getDeputeScoreUseCase } from "@/app/domains/deputes/use-cases/get-depute-score.use-case";
import { getDeputeVoteStatsUseCase } from "@/app/domains/deputes/use-cases/get-depute-vote-stats.use-case";
import { prismaDeputeAmendementStatsRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-amendement-stats.repository";
import { prismaDeputeScoreRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-score.repository";
import { prismaDeputeVoteStatsRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-vote-stats.repository";
import { JsonLd } from "@/app/_shared/seo/json-ld";
import { getDeputeLegislaturesUseCase } from "@/app/domains/deputes/use-cases/get-depute-legislatures.use-case";
import { getDeputeIdentityUseCase } from "@/app/domains/deputes/use-cases/get-depute-identity.use-case";
import { prismaDeputeLegislaturesRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-legislatures.repository";
import { prismaDeputeIdentityRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-identity.repository";
import { isUnknownEntity } from "@/app/(ui)/_shared/routing/unknown-entity";
import { isOk } from "@/app/_shared/result-pattern/result";

/** Une seule lecture par requête, partagée par generateMetadata et la page. */
const getLegislatures = cache((uid: string) =>
    getDeputeLegislaturesUseCase(prismaDeputeLegislaturesRepository, uid)
);

/**
 * Identité à la législature la plus récente où le député a siégé : c'est celle que voit un robot
 * (pas de sélecteur de législature côté serveur).
 */
const getLatestIdentity = cache(async (uid: string) => {
    const legislatures = await getLegislatures(uid);
    if (!isOk(legislatures) || legislatures.data.length === 0) return null;
    const identity = await getDeputeIdentityUseCase(
        prismaDeputeIdentityRepository,
        uid,
        Math.max(...legislatures.data)
    );
    return isOk(identity) ? identity.data : null;
});

/**
 * Chiffres du résumé de la fiche. Mêmes clés de cache que les routes API de la fiche
 * (`depute-vote-stats`…) : une fiche déjà ouverte ne refait aucune requête, et inversement.
 * Une lecture en échec donne `null` : le résumé s'écrit avec ce qui reste.
 */
async function loadResumeData(uid: string, legislature: number): Promise<DeputeResumeData> {
    const key = (endpoint: string) => [endpoint, uid, String(legislature)];
    const [voteStats, amendementStats, score] = await Promise.all([
        cachedResult(() => getDeputeVoteStatsUseCase(prismaDeputeVoteStatsRepository, uid, legislature), key("depute-vote-stats")),
        cachedResult(() => getDeputeAmendementStatsUseCase(prismaDeputeAmendementStatsRepository, uid, legislature), key("depute-amendement-stats")),
        cachedResult(() => getDeputeScoreUseCase(prismaDeputeScoreRepository, uid, legislature), key("depute-score")),
    ]);
    return {
        voteStats: isOk(voteStats) ? voteStats.data : null,
        amendementStats: isOk(amendementStats) ? amendementStats.data : null,
        score: isOk(score) ? score.data : null,
    };
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ uid: string }>;
}): Promise<Metadata> {
    const { uid } = await params;
    try {
        const identity = await getLatestIdentity(uid);
        return identity ? buildDeputeMetadata(identity) : {};
    } catch (e) {
        console.error(e);
        return {};
    }
}

export default async function DeputePage({
    params,
}: {
    params: Promise<{ uid: string }>;
}) {
    const { uid } = await params;

    // Député n'ayant siégé dans aucune législature : 404 (une panne de la base n'en est pas une).
    const legislatures = await getLegislatures(uid);
    if (isUnknownEntity(legislatures)) notFound();

    const identity = await getLatestIdentity(uid);
    const personJsonLd = identity ? buildDeputeJsonLd(identity) : null;
    const resume = identity
        ? buildDeputeResume(identity, await loadResumeData(uid, identity.legislature))
        : [];

    return (
        <>
            {identity && personJsonLd && (
                <>
                    <JsonLd data={personJsonLd} />
                    <JsonLd data={buildDeputeBreadcrumbJsonLd(identity)} />
                </>
            )}
            <DeputePageClient uid={uid} initialIdentity={identity} />
            {identity && <DeputeResume name={fullName(identity) ?? uid} phrases={resume} />}
        </>
    );
}
