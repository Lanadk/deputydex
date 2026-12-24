import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { BentoGridLib, BentoTileLib } from "@/app/(ui)/component-library/molecules/bento/bento-lib";
import { DEBATS_VUES } from "@/app/(ui)/(views)/(db)/debats/debats-vues";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
    title: "Débats publics à l'Assemblée nationale",
    description: "Les débats en séance publique, les prises de parole dans l'hémicycle et les questions des députés avec les réponses du Gouvernement.",
    path: "/debats",
});

export default function DebatsPage() {
    return (
        <BaseLayout>
            {/* Sur téléphone, la barre du haut porte déjà ce titre. */}
            <div className="debats-entete debats-entete--accueil">
                <PageHeaderLib title="Débats publics" subtitle="Qui a dit quoi à l'Assemblée ? Choisis par où commencer." />
            </div>

            <BentoGridLib className="debats-hub" columns={2} rowMinHeight={200} ariaLabel="Choisir ce que consulter">
                {DEBATS_VUES.map(({ slug, titre, resume, icon: Icon, couleur }) => (
                    <BentoTileLib key={slug} href={`/debats/${slug}`} variant="solid" color={couleur}>
                        <span className="debats-tuile">
                            <span className="debats-tuile__icone"><Icon aria-hidden="true" size={28} /></span>
                            <span className="debats-tuile__titre">{titre}</span>
                            <span className="debats-tuile__resume">{resume}</span>
                            <span className="debats-tuile__action">
                                <span className="debats-tuile__consulter">Consulter</span> <ArrowRight aria-hidden="true" size={16} />
                            </span>
                        </span>
                    </BentoTileLib>
                ))}
            </BentoGridLib>
        </BaseLayout>
    );
}
