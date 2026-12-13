import type { MetadataRoute } from "next";
import { APP_BACKGROUND_COLOR, DEFAULT_DESCRIPTION, SITE_NAME } from "@/app/_shared/seo/seo.config";

/** Ajouté à l'écran d'accueil, le site s'ouvre en plein écran, sans l'interface du navigateur. */
export default function manifest(): MetadataRoute.Manifest {
    return {
        name: SITE_NAME,
        short_name: SITE_NAME,
        description: DEFAULT_DESCRIPTION,
        lang: "fr",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: APP_BACKGROUND_COLOR,
        theme_color: APP_BACKGROUND_COLOR,
        icons: [
            { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
            { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
            { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
    };
}
