import type { Metadata } from "next";
import AvancePageClient from "@/app/(ui)/(views)/(db)/statistics/avance/avance-page-client";
import { statistiquesAvanceesDescription, statistiquesAvanceesTitle } from "@/app/(ui)/(views)/(db)/statistics/statistics-seo";
import { nombreStatistiques } from "@/app/(ui)/_shared/statistics/catalog/nombre-statistiques";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
    title: statistiquesAvanceesTitle(),
    description: statistiquesAvanceesDescription(nombreStatistiques()),
    path: "/statistics/avance",
});

export default function StatisticsAvancePage() {
    return <AvancePageClient />;
}