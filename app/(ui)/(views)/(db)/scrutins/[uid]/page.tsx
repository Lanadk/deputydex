import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import ScrutinPageClient from "@/app/(ui)/(views)/(db)/scrutins/[uid]/scrutin-page-client";
import { scrutinsGateway } from "@/app/(ui)/gateways/scrutins/scrutins.gateway";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

/** Une seule lecture par requête, partagée par generateMetadata et la page. `undefined` : lecture impossible ; `null` : n'existe pas. */
const getScrutin = cache(async (uid: string) => {
    try {
        return await scrutinsGateway.findScrutinDetail(uid);
    } catch (error) {
        console.error(error);
        return undefined;
    }
});

export async function generateMetadata({
    params,
}: {
    params: Promise<{ uid: string }>;
}): Promise<Metadata> {
    const { uid } = await params;
    const scrutin = await getScrutin(uid);
    if (!scrutin) return {};

    const { numero, titre, resultat } = scrutin;
    const title = numero ? `Scrutin n° ${numero}` : "Scrutin";
    const description = [resultat.libelle, titre ? capitalizeFirst(titre) : null].filter(Boolean).join(" : ");

    return buildPageMetadata({ title, description, path: `/scrutins/${uid}` });
}

export default async function ScrutinPage({
    params,
}: {
    params: Promise<{ uid: string }>;
}) {
    const { uid } = await params;
    const scrutin = await getScrutin(uid);
    if (scrutin === null) notFound();

    // Scrutin déjà lu ici : transmis au client pour l'en-tête et la section Résultat,
    // qui n'ont plus à le redemander. En cas d'erreur serveur, le client le charge lui-même.
    return <ScrutinPageClient uid={uid} initialScrutin={scrutin ?? null} />;
}
