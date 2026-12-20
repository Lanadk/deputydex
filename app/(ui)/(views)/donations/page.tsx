import type { Metadata } from "next";
import {DonationsContent, type DonationReturnStatus} from "@/app/(ui)/(views)/donations/donations-content";

export const metadata: Metadata = {
    title: "Faire un don",
    description: "Soutenez le développement de Députédex, un projet indépendant qui rend accessibles les données publiques de l'Assemblée nationale.",
    alternates: { canonical: "/donations" },
    openGraph: {
        title: "Faire un don | Députédex",
        description: "Soutenez le développement de Députédex, un projet indépendant qui rend accessibles les données publiques de l'Assemblée nationale.",
        url: "/donations",
    },
};

function toReturnStatus(value: string | string[] | undefined): DonationReturnStatus | undefined {
    return value === "merci" || value === "annule" ? value : undefined;
}

export default async function DonationPage({searchParams}: Readonly<{searchParams: Promise<{don?: string | string[]}>}>) {
    const {don} = await searchParams;
    return <DonationsContent status={toReturnStatus(don)} portalUrl={process.env.NEXT_PUBLIC_DONATION_PORTAL_URL}/>;
}
