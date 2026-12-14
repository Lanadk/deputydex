import { Suspense } from "react";
import type { Metadata } from "next";
import ClassementPageClient from "@/app/(ui)/(views)/(db)/classement/classement-page-client";

const description = "Le classement des députés et des groupes par score d'activité sur la législature, au global et thème par thème.";

export const metadata: Metadata = {
    title: "Classement",
    description,
    alternates: { canonical: "/classement" },
    openGraph: { title: "Classement | Députédex", description, url: "/classement" },
};

export default function ClassementPage() {
    return (
        <Suspense>
            <ClassementPageClient />
        </Suspense>
    );
}
