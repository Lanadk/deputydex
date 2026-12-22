import type { Metadata } from "next";
import GroupesPageClient from "@/app/(ui)/(views)/(db)/groupes/groupes-page-client";
import { getAssembleeCounts, getGroupesCount } from "@/app/assemblee-counts";
import { listeGroupesDescription, listeGroupesTitle } from "@/app/_shared/seo/assemblee-titles";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

// Rendu à chaque requête (les lectures passent par le cache serveur) : le titre annonce le nombre
// de groupes, qui ne peut pas être lu au build, sans accès à la base.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
    const total = await getGroupesCount();
    return buildPageMetadata({
        title: listeGroupesTitle(total),
        description: listeGroupesDescription(total),
        path: "/groupes",
    });
}

export default async function GroupesPage() {
    const [total, { legislature }] = await Promise.all([getGroupesCount(), getAssembleeCounts()]);
    return <GroupesPageClient total={total} totalLegislature={legislature} />;
}