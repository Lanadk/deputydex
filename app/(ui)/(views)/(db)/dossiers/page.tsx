import type { Metadata } from "next";
import { Suspense } from "react";
import DossiersPageClient from "@/app/(ui)/(views)/(db)/dossiers/dossiers-page-client";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
    title: "Dossiers législatifs de l'Assemblée nationale",
    description: "Les projets et propositions de loi à l'Assemblée nationale : où en est chaque texte, ses amendements, ses débats et ses votes.",
    path: "/dossiers",
});

export default function DossiersPage() {
    // Les filtres se lisent dans l'adresse, inconnue au build.
    return <Suspense><DossiersPageClient /></Suspense>;
}
