import type { Metadata } from "next";
import HemicyclePageClient from "@/app/(ui)/(views)/(db)/hemicycle/hemicycle-page-client";
import { getAssembleeCounts, getGroupesCount } from "@/app/assemblee-counts";
import { hemicycleDescription, hemicycleTitle } from "@/app/_shared/seo/assemblee-titles";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

// Rendu à chaque requête (les lectures passent par le cache serveur) : le titre annonce les effectifs,
// qui ne peuvent pas être lus au build, sans accès à la base.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
    const [groupes, { deputes }] = await Promise.all([getGroupesCount(), getAssembleeCounts()]);
    return buildPageMetadata({
        title: hemicycleTitle(deputes),
        description: hemicycleDescription(deputes, groupes),
        path: "/hemicycle",
    });
}

export default async function HemicyclePage() {
    const [groupes, { deputes, legislature }] = await Promise.all([getGroupesCount(), getAssembleeCounts()]);
    return <HemicyclePageClient nbDeputes={deputes} nbGroupes={groupes} totalLegislature={legislature} />;
}