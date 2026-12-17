import {Vote} from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ChartConfig, RegistryEntry } from "@/app/(ui)/section-engine";
import {groupesGateway} from "@/app/(ui)/gateways/groupes/groupes.gateway";
import {GroupeComportementDTO} from "@/app/domains/groupes/dto/groupe-comportement.dto";
import type {GroupeParams} from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/groupe-params.types";

const CHARTS = {
    'chart-evolution-participation-legislature': {
        title: 'Evolution de la participation durant la législature',
        theme: 'participation',
        displayType: 'line'
    }
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const chart = makeRegistryHelper(CHARTS, "ChartConfig");

export const GROUPE_COMPORTEMENT_POLITIQUE_SECTION = defineSection({
    id: 'comportement-politique',
    label: 'Comportement politique',
    description: 'Participation, proximité avec les autres groupes et évolution des votes',
    icon: Vote,
    cols: 4,
    lazy: true,
    fetch: async ({code, legislature: leg}: GroupeParams) => {
        const comportement: GroupeComportementDTO = await groupesGateway.getGroupeComportement(code, leg);
        return {
            'chart-evolution-participation-legislature': {
                data: (comportement.evolutionParticipationLegislature?? []).map(d => ({
                    label: d.key,
                    value: d.value
                })),
            }
        };
    },
    blocks: [
        {type: 'chart', colSpan: 4, config: chart('chart-evolution-participation-legislature')},
    ]
});
