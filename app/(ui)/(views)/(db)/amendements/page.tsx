import type { Metadata } from "next";
import { Suspense } from "react";
import AmendementsPageClient from "@/app/(ui)/(views)/(db)/amendements/amendements-page-client";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
    title: "Amendements de l'Assemblée nationale",
    description:
        "Les amendements déposés à l'Assemblée nationale : le texte proposé, son auteur, ses raisons, ce qu'il est devenu et le vote des députés.",
    path: "/amendements",
});

export default function AmendementsPage() {
    // Les filtres se lisent dans l'adresse, inconnue au build.
    return <Suspense><AmendementsPageClient /></Suspense>;
}
