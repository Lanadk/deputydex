import type { Metadata } from "next";
import MethodologieClient from "@/app/(ui)/(views)/methodologie/methodologie-client";

const DESCRIPTION = "Comment Députédex calcule ses indicateurs et construit ses graphiques : définitions, formules, justifications et détail technique.";

export const metadata: Metadata = {
    title: "Méthodologie",
    description: DESCRIPTION,
    alternates: { canonical: "/methodologie" },
    openGraph: {
        title: "Méthodologie | Députédex",
        description: DESCRIPTION,
        url: "/methodologie",
    },
};

export default function MethodologiePage() {
    return <MethodologieClient />;
}
