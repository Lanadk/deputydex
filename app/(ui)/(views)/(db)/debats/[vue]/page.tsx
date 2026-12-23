import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DebatsVueClient from "@/app/(ui)/(views)/(db)/debats/debats-page-client";
import { getDebatsVue } from "@/app/(ui)/(views)/(db)/debats/debats-vues";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

type Props = { params: Promise<{ vue: string }>; searchParams: Promise<{ theme?: string }> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
    const vue = getDebatsVue((await params).vue);
    if (!vue) return {};
    return buildPageMetadata({ title: `${vue.titre} à l'Assemblée nationale`, description: vue.resume, path: `/debats/${vue.slug}` });
}

export default async function DebatsVuePage({ params, searchParams }: Props) {
    const vue = getDebatsVue((await params).vue);
    if (!vue) notFound();
    return <DebatsVueClient slug={vue.slug} theme={(await searchParams).theme ?? null} />;
}
