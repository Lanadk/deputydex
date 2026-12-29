import type { NextConfig } from "next";
import { apiRewrites } from "./api-rewrites";

const nextConfig: NextConfig = {
    output: 'standalone',
    // Dev seulement : `next dev -H 0.0.0.0` pour tester depuis un téléphone du réseau local.
    allowedDevOrigins: ['127.0.0.1', '192.168.*.*'],
    // Anciennes adresses, redirigées (liens existants, moteurs de recherche) ; la requête (?groupe=) est conservée.
    async redirects() {
        return [
            { source: '/deputydex', destination: '/deputes', permanent: true },
            { source: '/contribute', destination: '/about-us', permanent: true },
        ];
    },
    // Les données viennent de deputydex-api ; lu au build.
    async rewrites() {
        return apiRewrites();
    },
    images: {
        remotePatterns: [
            //protocol : 'https' + hostname: 'nosdeputes.fr' pour autoriser l'affichage.
        ],
    },
};

export default nextConfig;
