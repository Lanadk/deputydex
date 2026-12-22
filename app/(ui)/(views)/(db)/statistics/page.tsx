import type { Metadata } from "next";
import StatisticsHubClient from "@/app/(ui)/(views)/(db)/statistics/statistics-hub-client";
import { statistiquesDescription, statistiquesTitle } from "@/app/(ui)/(views)/(db)/statistics/statistics-seo";
import { themesDisponibles } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes.registry";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
    title: statistiquesTitle(),
    description: statistiquesDescription(themesDisponibles().length),
    path: "/statistics",
});

export default function StatisticsPage() {
    return <StatisticsHubClient />;
}