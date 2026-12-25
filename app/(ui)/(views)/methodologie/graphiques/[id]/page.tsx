import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";
import { cheminGraphique } from "@/app/(ui)/components/methodologie/lien-comprendre";
import { GRAPHIQUES, trouverGraphique } from "@/app/(ui)/components/methodologie/explications";
import { METHODOLOGIES_A_VENIR, trouverAVenir } from "@/app/(ui)/components/methodologie/a-venir";
import AVenirClient from "@/app/(ui)/(views)/methodologie/graphiques/[id]/a-venir-client";
import GraphiqueClient from "@/app/(ui)/(views)/methodologie/graphiques/[id]/graphique-client";

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => [...GRAPHIQUES, ...METHODOLOGIES_A_VENIR].map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const aVenir = trouverAVenir(id);
    // Une page sans contenu ne doit pas être référencée.
    if (aVenir) return { title: `Méthodologie : ${aVenir.titre}`, robots: { index: false } };
    const graphique = trouverGraphique(id);
    if (!graphique) return {};
    return buildPageMetadata({ title: `Méthodologie : ${graphique.titre}`, description: graphique.montre, path: cheminGraphique(graphique.id) });
}

export default async function GraphiquePage({ params }: Props) {
    const { id } = await params;
    if (trouverAVenir(id)) return <AVenirClient id={id} />;
    if (!trouverGraphique(id)) notFound();
    return <GraphiqueClient id={id} />;
}
