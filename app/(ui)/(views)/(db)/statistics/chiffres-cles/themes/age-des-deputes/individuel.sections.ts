import { REGLE_AGE } from "@/app/_shared/statistics/regle-age";
import { CalendarDays } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ParagraphItem, DeputeCardData, RegistryEntry, CardConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { DeputeAgeDTO, DeputesAgeExtremesDTO } from "@/app/domains/deputes/dto/deputes-age-extremes.dto";
import { DeputesCardDTO } from "@/app/domains/deputes/dto/deputes-card.dto";

const CARDS = {
    "card-deputes-age-extremes": { displayType: "depute-card-pair" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
/** Même principe, au niveau d'un député précis plutôt que d'un groupe — voir `DeputeMiniCard`. */
function toDeputeCardData(row: DeputeAgeDTO, cards: DeputesCardDTO[], caption: string): DeputeCardData | null {
    const found = cards.find((c) => c.deputeUID === row.deputeUid);
    if (!found) return null;

    return {
        uid: row.deputeUid,
        fullName: found.deputeFullName,
        groupeCode: found.deputeGroupeCode,
        age: row.age,
        image: found.deputeImage,
        href: `/deputes/${row.deputeUid}`,
        caption,
    };
}

type DeputeAgeRecitData = { legislature: number } & DeputesAgeExtremesDTO;

/** Récit dynamique côté individus — ici la personnification est correcte : ce sont bien des personnes qui sont jeunes ou doyen·nes, pas un groupe. */
function buildDeputeAgeRecit(dto: DeputeAgeRecitData | undefined): ParagraphItem[] {
    if (!dto || (!dto.plusJeune && !dto.plusAge)) return [{ type: "text", content: "Données indisponibles pour l'instant." }];

    const items: ParagraphItem[] = [
        { type: "text", content: `Données pour la ${dto.legislature}ᵉ législature.` },
    ];

    if (dto.plusJeune) {
        items.push({ type: "highlight", content: `Le·la député·e le/la plus jeune de l'Assemblée a ${dto.plusJeune.age} ans.` });
    }
    if (dto.plusAge) {
        items.push({ type: "highlight", content: `Le·la doyen·ne de l'Assemblée a ${dto.plusAge.age} ans.` });
    }

    return items;
}

export const AGE_INDIVIDUEL_SECTION = defineSection({
        id: "age-des-deputes-individuel",
        label: "Les âges extrêmes",
        icon: CalendarDays,
        description: "Au-delà des moyennes : le/la plus jeune député·e et le/la doyen·ne de l'Assemblée. " +
            "Âge calculé à partir de la date de naissance déclarée, parmi les député·es de la législature sélectionnée. " + REGLE_AGE,
        cols: 4,
        lazy: false,
        fetch: async ({ legislature: leg }: ThemeParams) => {
            const [deputesAge, deputesCards] = await Promise.all([
                deputesGateway.getDeputesAgeExtremes(leg),
                deputesGateway.getDeputesCards(leg),
            ]);

            const deputeExtremes = [
                deputesAge.plusJeune && toDeputeCardData(deputesAge.plusJeune, deputesCards, "Le/la plus jeune"),
                deputesAge.plusAge && toDeputeCardData(deputesAge.plusAge, deputesCards, "Le/la doyen·ne"),
            ].filter((c): c is Exclude<typeof c, false | null | undefined> => !!c);

            return {
                "depute-age-recit": { legislature: leg, ...deputesAge },
                "card-deputes-age-extremes": { data: { cards: deputeExtremes } },
            };
        },
        blocks: [
            { type: "card", colSpan: 4, config: card("card-deputes-age-extremes") },
            {
                type: "paragraph",
                colSpan: 4,
                dataId: "depute-age-recit",
                render: buildDeputeAgeRecit,
            },
        ],
});
