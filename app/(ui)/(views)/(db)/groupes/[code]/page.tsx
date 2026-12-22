import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { getGroupeLegislaturesUseCase } from "@/app/domains/groupes/use-cases/get-groupe-legislatures.use-case";
import { prismaGroupeLegislaturesRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupe-legislatures.repository";
import { isUnknownEntity } from "@/app/(ui)/_shared/routing/unknown-entity";
import GroupePageClient from "@/app/(ui)/(views)/(db)/groupes/[code]/groupe-page-client";
import { getCurrentLegislatureUseCase } from "@/app/domains/legislatures/use-cases/get-current-legislature.use-case";
import { prismaLegislaturesRepository } from "@/app/infrastructure/legislatures/repositories/prisma-legislatures.repository";
import { getGroupeInfosUseCase } from "@/app/domains/groupes/use-cases/get-groupe-infos.use-case";
import { prismaGroupeInfosRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupe-infos.repository";
import { isOk } from "@/app/_shared/result-pattern/result";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";
import { JsonLd } from "@/app/_shared/seo/json-ld";
import {
    buildGroupeBreadcrumbJsonLd,
    buildGroupeDescription,
    buildGroupeJsonLd,
    groupePath,
} from "@/app/(ui)/(views)/(db)/groupes/[code]/groupe-seo";

/** Une seule lecture par requête, partagée par generateMetadata et la page. */
const getInfos = cache(async (code: string) => {
    const legislatureResult = await getCurrentLegislatureUseCase(prismaLegislaturesRepository);
    if (!isOk(legislatureResult)) return null;

    const infosResult = await getGroupeInfosUseCase(
        prismaGroupeInfosRepository,
        code,
        legislatureResult.data.number
    );
    return isOk(infosResult) ? infosResult.data : null;
});

export async function generateMetadata({
    params,
}: {
    params: Promise<{ code: string }>;
}): Promise<Metadata> {
    const { code } = await params;

    try {
        const infos = await getInfos(code);
        if (!infos) return {};

        return buildPageMetadata({
            title: infos.groupeLabel,
            description: buildGroupeDescription(infos),
            path: groupePath(code),
        });
    } catch (e) {
        console.error(e);
        return {};
    }
}

export default async function GroupePage({
                                             params,
                                         }: {
    params: Promise<{ code: string }>;
}) {
    const { code } = await params;

    // Code de groupe n'ayant existé dans aucune législature : 404 (une panne de la base n'en est pas une).
    const legislatures = await getGroupeLegislaturesUseCase(prismaGroupeLegislaturesRepository, code);
    if (isUnknownEntity(legislatures)) notFound();

    // Panne de la base : la page s'affiche, seules les données structurées manquent.
    const infos = await getInfos(code).catch(() => null);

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
