import type { Metadata } from "next";
import DebatsPageClient from "@/app/(ui)/(views)/(db)/debats/debats-page-client";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
    title: "Débats publics à l'Assemblée nationale",
    description: "Les débats en séance publique, les prises de parole dans l'hémicycle et les questions des députés avec les réponses du Gouvernement.",
    path: "/debats",
});

export default function DebatsPage() {
    return <DebatsPageClient />;
}
