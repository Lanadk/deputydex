import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    output: 'standalone',
    // Dev seulement : `next dev -H 0.0.0.0` pour tester depuis un téléphone du réseau local.
    allowedDevOrigins: ['127.0.0.1', '192.168.*.*'],
    images: {
        remotePatterns: [
            //protocol : 'https' + hostname: 'nosdeputes.fr' pour autoriser l'affichage.
        ],
    },
};

export default nextConfig;
