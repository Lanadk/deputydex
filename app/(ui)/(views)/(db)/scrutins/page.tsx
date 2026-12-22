import type { Metadata } from "next";
import ScrutinsPageClient from "@/app/(ui)/(views)/(db)/scrutins/scrutins-page-client";
import { getAssembleeCounts, getScrutinsCount } from "@/app/assemblee-counts";
import { listeScrutinsDescription, listeScrutinsTitle } from "@/app/_shared/seo/assemblee-titles";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

// Rendu à chaque requête (les lectures passent par le cache serveur) : le titre annonce le nombre
// de scrutins, qui ne peut pas être lu au build, sans accès à la base.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
    const [total, { legislature }] = await Promise.all([getScrutinsCount(), getAssembleeCounts()]);
    return buildPageMetadata({
        title: listeScrutinsTitle(total),
        description: listeScrutinsDescription(total, legislature),
        path: "/scrutins",
    });
}

export default async function ScrutinsPage() {
    const [total, { legislature }] = await Promise.all([getScrutinsCount(), getAssembleeCounts()]);
    return <ScrutinsPageClient total={total} totalLegislature={legislature} />;
}