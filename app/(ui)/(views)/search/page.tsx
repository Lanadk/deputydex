import type { Metadata } from "next";
import { Suspense } from "react";
import SearchPageClient from "@/app/(ui)/components/search/search-page-client";

export const metadata: Metadata = {
    title: "Recherche",
    description: "Rechercher dans les contenus de Députédex.",
    // Essai : la page n'est pas encore à référencer.
    robots: { index: false, follow: false },
};

export default function SearchPage() {
    // `useSearchParams` impose une frontière Suspense au prérendu.
    return (
        <Suspense>
            <SearchPageClient />
        </Suspense>
    );
}
