import type { Metadata } from "next";
import { Suspense } from "react";
import DeputesPageClient from "@/app/(ui)/(views)/(db)/deputes/deputes-page-client";
import { getAssembleeCounts } from "@/app/assemblee-counts";
import { listeDeputesDescription, listeDeputesTitle } from "@/app/_shared/seo/assemblee-titles";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

// Rendu à chaque requête (les lectures passent par le cache serveur) : le titre annonce le nombre
// de députés, qui ne peut pas être lu au build, sans accès à la base.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
    const { deputes, legislature } = await getAssembleeCounts();
    return buildPageMetadata({
        title: listeDeputesTitle(deputes),
        description: listeDeputesDescription(deputes, legislature),
        path: "/deputes",
    });
}

export default async function DeputesPage() {
    const { deputes, legislature } = await getAssembleeCounts();
    // Suspense requis par `useSearchParams` (filtre `?groupe=`) pour le rendu statique.
    return (
        <Suspense>
            <DeputesPageClient total={deputes} totalLegislature={legislature} />
        </Suspense>
    );
}
