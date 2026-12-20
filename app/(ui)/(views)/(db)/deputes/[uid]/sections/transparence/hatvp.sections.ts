import { FileText } from "lucide-react";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { defineSection } from "@/app/(ui)/section-engine";
import type { ParagraphItem } from "@/app/(ui)/section-engine";
import type { DeputeParams } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/depute-params.types";

const HATVP_SITE_URL = "https://www.hatvp.fr/";

export type HatvpPresentation = { lienHatvp: string | null; nomComplet: string };

/**
 * Renvoi vers la déclaration publiée par la HATVP. Les déclarations de patrimoine et d'intérêts
 * ne sont pas recopiées ici : seule la version publiée par la HATVP fait foi.
 */
export function buildHatvpPresentation(data: HatvpPresentation | undefined): ParagraphItem[] {
    const items: ParagraphItem[] = [
        {
            type: "callout",
            variant: "info",
            title: "Déclarations d'intérêts et de patrimoine",
            paragraphs: [
                "Les parlementaires déposent auprès de la Haute Autorité pour la transparence de la vie publique (HATVP) " +
                "une déclaration d'intérêts et d'activités et une déclaration de situation patrimoniale. La HATVP les publie sur son site.",
                "Députédex n'en reprend pas le contenu : la déclaration de référence est celle publiée par la HATVP.",
            ],
        },
    ];

    if (data?.lienHatvp) {
        items.push({
            type: "source",
            label: `Déclarations de ${data.nomComplet} sur le site de la HATVP`,
            href: data.lienHatvp,
        });
    } else {
        items.push(
            {
                type: "text",
                content:
                    "L'Assemblée nationale ne fournit pas de lien vers la HATVP pour ce député. " +
                    "Cela ne signifie pas qu'il n'a pas déposé de déclaration : elle peut exister sur le site de la HATVP.",
            },
            { type: "source", label: "Rechercher sur le site de la HATVP", href: HATVP_SITE_URL },
        );
    }
    return items;
}

export const DEPUTE_HATVP_SECTION = defineSection({
    id: "hatvp",
    label: "Déclarations HATVP",
    icon: FileText,
    description: "Lien vers les déclarations d'intérêts et de patrimoine publiées par la HATVP",
    cols: 4,
    lazy: true,
    fetch: async ({ uid, legislature }: DeputeParams) => {
        const identity = await deputesGateway.getDeputeIdentity(uid, legislature);
        const nomComplet = [identity.prenom, identity.nom].filter(Boolean).join(" ") || "ce député";
        return { "hatvp-presentation": { lienHatvp: identity.lienHatvp, nomComplet } satisfies HatvpPresentation };
    },
    blocks: [{ type: "paragraph", colSpan: 4, dataId: "hatvp-presentation", render: buildHatvpPresentation }],
});
