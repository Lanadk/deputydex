import { Wallet } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { CardConfig, ParagraphItem, RegistryEntry } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { remunerationGateway } from "@/app/(ui)/gateways/remuneration/remuneration.gateway";
import { AssembleeRemunerationDTO } from "@/app/domains/remuneration/dto/remuneration.dto";
import { avertissementRemuneration, euros } from "@/app/(ui)/_shared/statistics/remuneration/remuneration-section.helpers";
import { F_REMUNERATION_BRUT, F_REMUNERATION_RETENUE } from "@/app/(ui)/_shared/statistics/remuneration/remuneration-formules";

const CARDS = {
    "kpi-remuneration-moyenne": { displayType: "kpi-card" },
    "kpi-remuneration-mediane": { displayType: "kpi-card" },
    "kpi-remuneration-max": { displayType: "kpi-card" },
    "kpi-remuneration-min": { displayType: "kpi-card" },
    "kpi-remuneration-fonctions": { displayType: "kpi-card" },
    "kpi-remuneration-avec-retenue": { displayType: "kpi-card" },
    "kpi-remuneration-retenue-moyenne": { displayType: "kpi-card" },
    "kpi-remuneration-total": { displayType: "kpi-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");

type AssembleeRecitData = { legislature: number; assemblee: AssembleeRemunerationDTO };

/** Récit de l'Assemblée : le montant de référence, l'écart des extrêmes, le poids des retenues. */
export function buildAssembleeRecit(dto: AssembleeRecitData | undefined): ParagraphItem[] {
    if (!dto) return [{ type: "text", content: "Données indisponibles pour l'instant." }];
    const a = dto.assemblee;
    return [
        { type: "text", content: `Estimation pour la ${dto.legislature}ᵉ législature, sur ${a.nbDeputes} député·es ayant siégé.` },
        {
            type: "highlight",
            content: `Un·e député·e touche en moyenne ${euros(a.brutMensuelMoyen)} brut par mois ; la moitié touche moins de ${euros(a.brutMensuelMedian)}, l'indemnité parlementaire sans fonction ni retenue.`,
        },
        {
            type: "text",
            content: `${a.nbDeputesAvecFonction} député·es ont touché une indemnité de fonction en plus (Bureau, présidences de commission…), jusqu'à ${euros(a.brutMensuelMax)} par mois en moyenne. ` +
                `${a.nbDeputesAvecRetenue} ont eu au moins une session avec une retenue pour absence aux votes solennels, ${euros(a.retenuesTotal)} au total.`,
        },
    ];
}

export const REMUNERATION_ASSEMBLEE_SECTION = defineSection({
    id: "remuneration-assemblee",
    label: "Combien gagne un·e député·e",
    icon: Wallet,
    description: "L'indemnité parlementaire, les fonctions qui la complètent et les retenues pour absence aux votes solennels, sur la législature",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature: leg }: ThemeParams) => {
        const a = await remunerationGateway.getAssembleeRemuneration(leg);
        const kpi = (label: string, value: string | number) => ({ data: { label, value } });
        return {
            "remuneration-avertissement": { legislature: leg },
            "remuneration-assemblee-recit": { legislature: leg, assemblee: a } satisfies AssembleeRecitData,
            "kpi-remuneration-moyenne": kpi("brut mensuel moyen d'un·e député·e", euros(a.brutMensuelMoyen)),
            "kpi-remuneration-mediane": kpi("brut mensuel médian", euros(a.brutMensuelMedian)),
            "kpi-remuneration-max": kpi("brut mensuel moyen le plus élevé", euros(a.brutMensuelMax)),
            "kpi-remuneration-min": kpi("brut mensuel moyen le plus bas", euros(a.brutMensuelMin)),
            "kpi-remuneration-fonctions": kpi("député·es avec une fonction rémunérée", a.nbDeputesAvecFonction),
            "kpi-remuneration-avec-retenue": kpi("député·es avec au moins une retenue", a.nbDeputesAvecRetenue),
            "kpi-remuneration-retenue-moyenne": kpi("retenue moyenne, par député·e et par mois", euros(a.retenueMensuelleMoyenne, { centimes: true })),
            "kpi-remuneration-total": kpi(`brut total versé sur la ${leg}ᵉ législature`, euros(a.brutTotal)),
        };
    },
    blocks: [
        { type: "paragraph", colSpan: 4, dataId: "remuneration-avertissement", render: (data) => avertissementRemuneration(data?.legislature) },
        { type: "card", colSpan: 1, config: card("kpi-remuneration-moyenne") },
        { type: "card", colSpan: 1, config: card("kpi-remuneration-mediane") },
        { type: "card", colSpan: 1, config: card("kpi-remuneration-max") },
        { type: "card", colSpan: 1, config: card("kpi-remuneration-min") },
        { type: "card", colSpan: 1, config: card("kpi-remuneration-fonctions") },
        { type: "card", colSpan: 1, config: card("kpi-remuneration-avec-retenue") },
        { type: "card", colSpan: 1, config: card("kpi-remuneration-retenue-moyenne") },
        { type: "card", colSpan: 1, config: card("kpi-remuneration-total") },
        { type: "formulas", colSpan: 4, formulas: [F_REMUNERATION_BRUT, F_REMUNERATION_RETENUE] },
        {
            type: "paragraph",
            colSpan: 4,
            dataId: "remuneration-assemblee-recit",
            render: (data) => buildAssembleeRecit(data),
        },
    ],
});
