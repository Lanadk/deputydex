import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";
import { cheminGraphique } from "@/app/(ui)/components/methodologie/lien-comprendre";
import { GRAPHIQUES, trouverGraphique } from "@/app/(ui)/components/methodologie/explications";
import GraphiqueClient from "@/app/(ui)/(views)/methodologie/graphiques/[id]/graphique-client";

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => GRAPHIQUES.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const graphique = trouverGraphique((await params).id);
    if (!graphique) return {};
    return buildPageMetadata({ title: `Méthodologie : ${graphique.titre}`, description: graphique.montre, path: cheminGraphique(graphique.id) });
}

export default async function GraphiquePage({ params }: Props) {
    const { id } = await params;
    if (!trouverGraphique(id)) notFound();
    return <GraphiqueClient id={id} />;
}
