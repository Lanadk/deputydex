import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BaseLayoutLib, ErrorStateLib } from "lana-ui";
import { DossierArticle } from "@/app/(ui)/components/dossiers/dossier-article";
import { dossiersGateway } from "@/app/(ui)/gateways/dossiers/dossiers.gateway";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";
import { capitalizeFirst } from "@/app/_shared/utils/string";

type Props = { params: Promise<{ uid: string }> };

/** `undefined` : lecture impossible ; `null` : n'existe pas. */
const readDossier = cache(async (uid: string) => {
    try {
        return await dossiersGateway.findDossier(uid);
    } catch (error) {
        console.error(error);
        return undefined;
    }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { uid } = await params;
    const dossier = await readDossier(uid);
    if (!dossier) return {};
    return buildPageMetadata({
        title: capitalizeFirst(dossier.titre),
        description: `${dossier.etatAvancement.libelle}. Le parcours du texte, ses débats, ses amendements, ses votes et ceux qui y ont travaillé.`,
        path: `/dossiers/${uid}`,
    });
}

export default async function DossierPage({ params }: Props) {
    const dossier = await readDossier((await params).uid);
    if (dossier === null) notFound();
    return (
        <BaseLayoutLib>
            {dossier ? <DossierArticle dossier={dossier} /> : <ErrorStateLib />}
        </BaseLayoutLib>
    );
}
