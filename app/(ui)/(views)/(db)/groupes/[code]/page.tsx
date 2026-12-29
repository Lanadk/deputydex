import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { legislaturesGateway } from "@/app/(ui)/gateways/legislatures/legislatures.gateway";
import { lireOuNull } from "@/app/_shared/http/lire-ou-null";
import { isUnknownEntity } from "@/app/(ui)/_shared/routing/unknown-entity";
import GroupePageClient from "@/app/(ui)/(views)/(db)/groupes/[code]/groupe-page-client";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";
import { JsonLd } from "@/app/_shared/seo/json-ld";
import {
    buildGroupeBreadcrumbJsonLd,
    buildGroupeDescription,
    buildGroupeJsonLd,
    groupePath,
} from "@/app/(ui)/(views)/(db)/groupes/[code]/groupe-seo";

/** Une seule lecture par requête, partagée par generateMetadata et la page. */
const getInfos = cache((code: string) =>
    lireOuNull(async () => {
        const legislature = await legislaturesGateway.getCurrent();
        return legislature && groupesGateway.getGroupeInfos(code, legislature.number);
    })
);

export async function generateMetadata({
    params,
}: {
    params: Promise<{ code: string }>;
}): Promise<Metadata> {
    const { code } = await params;

    const infos = await getInfos(code);
    if (!infos) return {};

    return buildPageMetadata({
        title: infos.groupeLabel,
        description: buildGroupeDescription(infos),
        path: groupePath(code),
    });
}

export default async function GroupePage({
                                             params,
                                         }: {
    params: Promise<{ code: string }>;
}) {
    const { code } = await params;

    // Code de groupe n'ayant existé dans aucune législature : 404 (une panne n'en est pas une).
    const legislatures = await lireOuNull(() => groupesGateway.getGroupeLegislatures(code));
    if (isUnknownEntity(legislatures)) notFound();

    // Lecture impossible : la page s'affiche, seules les données structurées manquent.
    const infos = await getInfos(code);

    return (
        <>
            {infos && (
                <>
                    <JsonLd data={buildGroupeJsonLd(infos)} />
                    <JsonLd data={buildGroupeBreadcrumbJsonLd(infos)} />
                </>
            )}
            <GroupePageClient code={code} />
        </>
    );
}
