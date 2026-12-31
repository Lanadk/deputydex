import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BaseLayoutLib, ErrorStateLib } from "lana-ui";
import { AmendementArticle } from "@/app/(ui)/components/amendements/amendement-article";
import { amendementTitle } from "@/app/(ui)/components/amendements/amendement-labels";
import { amendementsGateway } from "@/app/(ui)/gateways/amendements/amendements.gateway";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

type Props = { params: Promise<{ uid: string }> };

/** `undefined` : lecture impossible ; `null` : n'existe pas. */
const readAmendement = cache(async (uid: string) => {
    try {
        return await amendementsGateway.findAmendement(uid);
    } catch (error) {
        console.error(error);
        return undefined;
    }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { uid } = await params;
    const amendement = await readAmendement(uid);
    if (!amendement) return {};
    const { article, auteur, dossier, issue } = amendement;
    const summary = [issue.libelle, article, auteur && `déposé par ${auteur.nom}`].filter(Boolean).join(", ");
    return buildPageMetadata({
        title: [amendementTitle(amendement), dossier?.titre].filter(Boolean).join(" : "),
        description: `${summary}. Le texte de l'amendement, ses raisons et son vote.`,
        path: `/amendements/${uid}`,
    });
}

export default async function AmendementPage({ params }: Props) {
    const amendement = await readAmendement((await params).uid);
    if (amendement === null) notFound();
    return (
        <BaseLayoutLib>
            {amendement ? <AmendementArticle amendement={amendement} /> : <ErrorStateLib />}
        </BaseLayoutLib>
    );
}
