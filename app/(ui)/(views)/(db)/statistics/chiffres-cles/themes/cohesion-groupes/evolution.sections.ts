import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { Users2 } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, EntityChartConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";

const ENTITY_CHARTS = {
    "entity-chart-cohesion-groupe": {
        title: `${TITRES_GRAPHIQUES["cohesion-par-mois"]} (en %)`,
        subtitle: "Cliquez un groupe pour retirer/remettre sa courbe — la liste inclut les Non inscrits et les groupes renommés/dissous en cours de législature (ex: UDR → UDDPLR), chacun avec sa propre période.",
        statDomain: "groupes",
        statSlug: "cohesion-evolution-groupes",
        displayType: "line-multi",
        variant: "parliament-group",
        entityLabel: "Groupes affichés",
    },
} satisfies Record<string, RegistryEntry<EntityChartConfig>>;

const entityChart = makeRegistryHelper(ENTITY_CHARTS, "EntityChartConfig");

export const COHESION_GROUPES_EVOLUTION_SECTION = defineSection({
    id: "cohesion-groupes-evolution",
    label: "Évolution de la cohésion par groupe",
    icon: Users2,
    description: "Tous les groupes sont superposés par défaut — cliquez un groupe pour retirer ou remettre " +
        "sa courbe à la volée, y compris les groupes renommés ou dissous en cours de législature " +
        "(ex: SOC-NUPES → SOC en 16ᵉ législature), chacun avec sa propre période.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature: leg, groupe }: ThemeParams & { groupe?: string }) => {
        const groupes = await groupesGateway.getGroupesList(leg);

        return {
            "entity-chart-cohesion-groupe": { entities: groupes.map((g) => ({ code: g.code, label: g.label })), seul: groupe },
        };
    },
    blocks: [
        { type: "entity-chart", colSpan: 4, config: entityChart("entity-chart-cohesion-groupe"), comprendre: "cohesion-par-mois" },
    ],
});
