import type { Metadata } from "next";
import MethodologieClient from "@/app/(ui)/(views)/methodologie/methodologie-client";

const DESCRIPTION = "Comment Députédex calcule la présence, le score d'activité et la rémunération des députés : explications simples, calculs refaits sur de vrais chiffres, formules et code.";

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
