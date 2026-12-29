import type { NextConfig } from "next";
import { apiRewrites } from "./api-rewrites";

const nextConfig: NextConfig = {
    output: 'standalone',
    // Dev seulement : `next dev -H 0.0.0.0` pour tester depuis un téléphone du réseau local.
    allowedDevOrigins: ['127.0.0.1', '192.168.*.*'],
    // Ancienne adresse de la liste des députés : redirigée (liens existants, moteurs de recherche), la requête (?groupe=) est conservée.
    async redirects() {
        return [{ source: '/deputydex', destination: '/deputes', permanent: true }];
    },
    // Domaines déplacés dans deputydex-api ; `beforeFiles`, pour passer avant les routes du site.
    async rewrites() {
        return { beforeFiles: apiRewrites(process.env.DEPUTYDEX_API_URL), afterFiles: [], fallback: [] };
    },
    images: {
        remotePatterns: [
            //protocol : 'https' + hostname: 'nosdeputes.fr' pour autoriser l'affichage.
        ],
    },
};

export default nextConfig;
