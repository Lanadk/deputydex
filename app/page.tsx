import type { Metadata } from "next";
import HomeClient from "@/app/home-client";
import { getHomeData } from "@/app/home-data";
import { getAssembleeCounts } from "@/app/assemblee-counts";
import { accueilDescription, accueilTitle } from "@/app/_shared/seo/assemblee-titles";

// Rendu à chaque requête (les lectures passent par le cache serveur) : jamais
// pré-rendu au build, qui n'a pas accès à la base.
export const dynamic = "force-dynamic";

/** Titre et description annoncent le nombre de députés en exercice (recherches générales). */
export async function generateMetadata(): Promise<Metadata> {
    const { deputes } = await getAssembleeCounts();
    const title = accueilTitle(deputes);
    const description = accueilDescription(deputes);
    return {
        title: { absolute: title },
        description,
        alternates: { canonical: "/" },
        openGraph: { title, description, url: "/" },
        twitter: { title, description },
    };
}

/**
 * Accueil : les données du héros et des tuiles (législature, groupes, chiffres)
 * sont lues ici, côté serveur (`getHomeData`) — le haut de la page arrive rempli
 * (référencement) sans attendre le reste. Les mini-graphiques et l'actu du mois
 * sont chargés par le client quand leur section approche de l'écran. Un bloc en
 * erreur côté serveur est rechargé par le client.
 */
export default async function Home() {
    const data = await getHomeData();
    return <HomeClient initial={data} />;
}
