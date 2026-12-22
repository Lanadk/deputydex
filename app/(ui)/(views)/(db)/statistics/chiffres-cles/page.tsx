import type { Metadata } from "next";
import ChiffresClesPageClient from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/chiffres-cles-page-client";
import { chiffresClesDescription, chiffresClesTitle } from "@/app/(ui)/(views)/(db)/statistics/statistics-seo";
import { themesDisponibles } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes.registry";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

const themes = themesDisponibles().length;

export const metadata: Metadata = buildPageMetadata({
    title: chiffresClesTitle(themes),
    description: chiffresClesDescription(themes),
    path: "/statistics/chiffres-cles",
});

export default function ChiffresClesPage() {
    return <ChiffresClesPageClient themes={themes} />;
}