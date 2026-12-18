import type { Metadata } from "next";
import { Suspense } from "react";
import DeputesPageClient from "@/app/(ui)/(views)/(db)/deputes/deputes-page-client";

export const metadata: Metadata = {
    title: "Députés",
    description: "Explorez l'intégralité des députés français de l'Assemblée nationale : mandats, groupes, activité " +
        "parlementaire, votes ainsi que leurs statistiques",
    alternates: { canonical: "/deputes" },
    openGraph: {
        title: "Députés",
        description: "Explorez l'intégralité des députés français de l'Assemblée nationale : mandats, groupes, " +
            "activité parlementaire, votes et leurs statistiques.",
        url: "/deputes",
    },
};

export default function DeputesPage() {
    // Suspense requis par `useSearchParams` (filtre `?groupe=`) pour le rendu statique.
    return (
        <Suspense>
            <DeputesPageClient />
        </Suspense>
    );
}
