import type { Metadata } from "next";
import LegislaturesPageClient from "@/app/(ui)/(views)/(db)/legislatures/legislatures-page-client";
import { getLegislaturesCount } from "@/app/assemblee-counts";
import { legislaturesDescription, legislaturesTitle } from "@/app/_shared/seo/assemblee-titles";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

// Rendu à chaque requête (les lectures passent par le cache serveur) : le titre annonce le nombre
// de législatures, qui ne peut pas être lu au build, sans accès à la base.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
    const total = await getLegislaturesCount();
    return buildPageMetadata({
        title: legislaturesTitle(total),
        description: legislaturesDescription(total),
        path: "/legislatures",
    });
}

export default async function LegislaturesPage() {
    return <LegislaturesPageClient total={await getLegislaturesCount()} />;
}