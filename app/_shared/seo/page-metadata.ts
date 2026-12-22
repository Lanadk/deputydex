import type { Metadata } from "next";
import { SITE_NAME } from "@/app/_shared/seo/seo.config";

type PageMetadataInput = {
    /** Titre court de la page : le gabarit du layout racine ajoute « | Députédex ». */
    title: string;
    description: string;
    /** Chemin canonique, relatif au site (`/deputes/PA123`). */
    path: string;
    /** `profile` pour une personne, `website` (défaut) sinon. */
    type?: "website" | "profile";
    /** Image de partage (aperçu réseaux sociaux, résultats images) ; sans elle, celle du layout racine. */
    image?: { path: string; width: number; height: number; alt: string };
};

/**
 * Métadonnées SEO d'une page : title, description, canonical, OpenGraph et Twitter.
 * Point d'entrée unique pour les `generateMetadata` des fiches (députés, groupes, scrutins, thèmes),
 * afin que le canonical et les balises de partage ne se désynchronisent pas.
 */
export function buildPageMetadata({ title, description, path, type = "website", image }: PageMetadataInput): Metadata {
    const fullTitle = `${title} | ${SITE_NAME}`;
    const images = image ? [{ url: image.path, width: image.width, height: image.height, alt: image.alt }] : undefined;
    return {
        title,
        description,
        alternates: { canonical: path },
        openGraph: { type, locale: "fr_FR", siteName: SITE_NAME, title: fullTitle, description, url: path, ...(images && { images }) },
        twitter: { card: "summary", title: fullTitle, description, ...(images && { images: [image!.path] }) },
    };
}
