import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import DeputePageClient from "@/app/(ui)/(views)/(db)/deputes/[uid]/depute-page-client";
import {
    buildDeputeBreadcrumbJsonLd,
    buildDeputeJsonLd,
    buildDeputeMetadata,
} from "@/app/(ui)/(views)/(db)/deputes/[uid]/depute-seo";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { lireOuNull } from "@/app/_shared/http/lire-ou-null";
import { JsonLd } from "@/app/_shared/seo/json-ld";
import { isUnknownEntity } from "@/app/(ui)/_shared/routing/unknown-entity";

/** Une seule lecture par requête, partagée par generateMetadata et la page. */
const getLegislatures = cache((uid: string) => lireOuNull(() => deputesGateway.getDeputeLegislatures(uid)));

/**
 * Identité à la législature la plus récente où le député a siégé : c'est celle que voit un robot
 * (pas de sélecteur de législature côté serveur).
 */
const getLatestIdentity = cache(async (uid: string) => {
    const legislatures = await getLegislatures(uid);
    if (!legislatures?.length) return null;
    return lireOuNull(() => deputesGateway.getDeputeIdentity(uid, Math.max(...legislatures)));
});

export async function generateMetadata({
    params,
}: {
    params: Promise<{ uid: string }>;
}): Promise<Metadata> {
    const { uid } = await params;
    const identity = await getLatestIdentity(uid);
    return identity ? buildDeputeMetadata(identity) : {};
}

export default async function DeputePage({
    params,
}: {
    params: Promise<{ uid: string }>;
}) {
    const { uid } = await params;

    // Député n'ayant siégé dans aucune législature : 404 (une panne n'en est pas une).
    const legislatures = await getLegislatures(uid);
    if (isUnknownEntity(legislatures)) notFound();

    const identity = await getLatestIdentity(uid);
    const personJsonLd = identity ? buildDeputeJsonLd(identity) : null;

    return (
        <>
            {identity && personJsonLd && (
                <>
                    <JsonLd data={personJsonLd} />
                    <JsonLd data={buildDeputeBreadcrumbJsonLd(identity)} />
                </>
            )}
            <DeputePageClient uid={uid} initialIdentity={identity} />
        </>
    );
}
