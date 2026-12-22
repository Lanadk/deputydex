import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ThemePageClient from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/[theme]/theme-page-client";
import {
    buildThemeBreadcrumbJsonLd,
    buildThemeJsonLd,
    themePath,
} from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/[theme]/theme-seo";
import { findKeyFigureTheme } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes.registry";
import { JsonLd } from "@/app/_shared/seo/json-ld";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

export async function generateMetadata({
    params,
}: {
    params: Promise<{ theme: string }>;
}): Promise<Metadata> {
    const { theme: slug } = await params;
    const theme = findKeyFigureTheme(slug);
    if (!theme) return {};

    return buildPageMetadata({
        title: `${theme.title} — Chiffres clés`,
        description: theme.teaser,
        path: themePath(slug),
    });
}

export default async function ChiffresClesThemePage({
    params,
}: {
    params: Promise<{ theme: string }>;
}) {
    const { theme: slug } = await params;
    const theme = findKeyFigureTheme(slug);
    if (!theme) notFound();

    const datasetJsonLd = buildThemeJsonLd(theme);

    return (
        <>
            {datasetJsonLd && <JsonLd data={datasetJsonLd} />}
            <JsonLd data={buildThemeBreadcrumbJsonLd(theme)} />
            <ThemePageClient slug={slug} />
        </>
    );
}
