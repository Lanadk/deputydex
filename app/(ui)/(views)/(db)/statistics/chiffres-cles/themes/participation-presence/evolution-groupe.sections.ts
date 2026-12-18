import { Users2 } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { EntityChartConfig, RegistryEntry } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { F_PARTICIPATION_GROUPE_MOIS } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/participation-presence/participation-presence.formules";

const ENTITY_CHARTS = {
    "entity-chart-participation-groupe": {
        title: "Évolution de la participation par groupe",
        subtitle: "Cliquez un groupe pour retirer/remettre sa courbe — la liste inclut les Non inscrits et les groupes renommés/dissous en cours de législature (ex: UDR → UDDPLR), chacun avec sa propre période.",
        statDomain: "groupes",
        statSlug: "participation-evolution-groupes",
        displayType: "line-multi",
        variant: "parliament-group",
        entityLabel: "Groupes affichés",
    },
} satisfies Record<string, RegistryEntry<EntityChartConfig>>;

const entityChart = makeRegistryHelper(ENTITY_CHARTS, "EntityChartConfig");

export const PARTICIPATION_EVOLUTION_GROUPE_SECTION = defineSection({
    id: "participation-presence-evolution-groupe",
    label: "Évolution de la participation par groupe",
    icon: Users2,
    description: "Tous les groupes sont superposés par défaut — cliquez un groupe pour retirer ou remettre " +
        "sa courbe à la volée, y compris les groupes renommés ou dissous en cours de législature " +
        "(ex: SOC-NUPES → SOC en 16ᵉ législature), chacun avec sa propre période.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature: leg }: ThemeParams) => {
        const groupes = await groupesGateway.getGroupesList(leg);

        return {
            "entity-chart-participation-groupe": { entities: groupes.map((g) => ({ code: g.code, label: g.label })) },
        };
    },
    blocks: [
        { type: "entity-chart", colSpan: 4, config: entityChart("entity-chart-participation-groupe"), formulas: [F_PARTICIPATION_GROUPE_MOIS] },
    ],
});
