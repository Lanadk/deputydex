import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import DeputyCard from "@/app/(ui)/components/deputes/deputy-card";
import { AnchorLayoutFixHeader } from "@/app/(ui)/component-library/template/sections/anchor-section-header-fix/anchor-layout-fix-header";
import {
    buildGroupeDeputesBreadcrumbJsonLd,
    buildGroupeDeputesJsonLd,
    groupeDeputesDescription,
    groupeDeputesPath,
    groupeDeputesTitle,
} from "@/app/(ui)/(views)/(db)/groupes/[code]/deputes/groupe-deputes-seo";
import { getDeputesEnExercice } from "@/app/assemblee-counts";
import { JsonLd } from "@/app/_shared/seo/json-ld";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";
import { deputesDuGroupe } from "@/app/domains/deputes/depute-groupe";

// Rendu à chaque requête (les lectures passent par le cache serveur) : pas de lecture de la base au build.
export const dynamic = "force-dynamic";

/** Une seule lecture par requête, partagée par generateMetadata et la page. */
const getMembres = cache(async (code: string) => {
    const { legislature, deputes } = await getDeputesEnExercice();
    return { legislature, membres: deputes ? deputesDuGroupe(deputes, code) : null };
});

export async function generateMetadata({
    params,
}: {
    params: Promise<{ code: string }>;
}): Promise<Metadata> {
    const { code } = await params;
    const { legislature, membres } = await getMembres(code);
    const premier = membres?.[0];
    if (!membres || !premier) return {};

    const label = premier.groupeLabel ?? code;
    return buildPageMetadata({
        title: groupeDeputesTitle(label, membres.length),
        description: groupeDeputesDescription(label, membres.length, legislature),
        path: groupeDeputesPath(code),
    });
}

/**
 * Les députés en exercice d'un groupe, rendus côté serveur : la liste de leurs fiches est dans le HTML
 * initial. Législature en cours seulement (la liste des députés en exercice n'existe que pour elle).
 */
export default async function GroupeDeputesPage({
    params,
}: {
    params: Promise<{ code: string }>;
}) {
    const { code } = await params;
    const { membres } = await getMembres(code);

    // Base injoignable : une erreur, pas un 404 (le groupe peut très bien exister).
    if (!membres) throw new Error("Députés du groupe indisponibles");
    const premier = membres[0];
    if (!premier) notFound();

    const label = premier.groupeLabel ?? code;

    return (
        <>
            <JsonLd data={buildGroupeDeputesJsonLd(label, membres)} />
            <JsonLd data={buildGroupeDeputesBreadcrumbJsonLd(code, label)} />
            <AnchorLayoutFixHeader
                title={groupeDeputesTitle(label, membres.length)}
                subtitle={`Les députés du groupe ${label} à l'Assemblée nationale : cliquez sur un député pour consulter sa fiche détaillée.`}
                sections={[]}
            >
                <div className="mb-6">
                    <Link href={`/groupes/${code}`} className="btn-lib btn-lib--secondary btn-lib--medium">
                        Voir la fiche du groupe
                    </Link>
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {membres.map((depute) => (
                        <DeputyCard
                            key={depute.uid}
                            uid={depute.uid}
                            nom={[depute.prenom, depute.nom].filter(Boolean).join(" ")}
                            groupe={depute.groupeCode ?? ""}
                            image={depute.photoPath ?? ""}
                        />
                    ))}
                </div>
            </AnchorLayoutFixHeader>
        </>
    );
}
