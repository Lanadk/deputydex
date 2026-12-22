import { Suspense } from "react";
import type { Metadata } from "next";
import ClassementPageClient from "@/app/(ui)/(views)/(db)/classement/classement-page-client";
import { getAssembleeCounts, getGroupesCount } from "@/app/assemblee-counts";
import { classementDescription, classementTitle } from "@/app/_shared/seo/assemblee-titles";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

// Rendu à chaque requête (les lectures passent par le cache serveur) : le titre annonce les effectifs,
// qui ne peuvent pas être lus au build, sans accès à la base.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
    const [groupes, { deputes }] = await Promise.all([getGroupesCount(), getAssembleeCounts()]);
    return buildPageMetadata({
        title: classementTitle(deputes, groupes),
        description: classementDescription(deputes, groupes),
        path: "/classement",
    });
}

export default async function ClassementPage() {
    const [groupes, { deputes, legislature }] = await Promise.all([getGroupesCount(), getAssembleeCounts()]);
    return (
        <Suspense>
            <ClassementPageClient nbDeputes={deputes} nbGroupes={groupes} totalLegislature={legislature} />
        </Suspense>
    );
}