import { FileText } from "lucide-react";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, CardConfig } from "@/app/(ui)/section-engine";
import type { DeputeParams } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/depute-params.types";

const CARDS = {
    "kpi-amendements-deposes": { displayType: "kpi-card" },
    "kpi-amendements-adoptes": { displayType: "kpi-card" },
    "kpi-amendements-taux": { displayType: "kpi-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");

export const DEPUTE_AMENDEMENTS_SECTION = defineSection({
    id: "amendements",
    label: "Amendements",
    icon: FileText,
    description: "Amendements déposés et adoptés sur cette législature",
    cols: 3,
    mobileCols: 2,
    lazy: true,
    fetch: async ({ uid, legislature }: DeputeParams) => {
        const amendementStats = await deputesGateway.getDeputeAmendementStats(uid, legislature);
        return {
            "kpi-amendements-deposes": {
                data: { label: "amendements déposés", value: amendementStats.totalDepose },
            },
            "kpi-amendements-adoptes": {
                data: { label: "amendements adoptés", value: amendementStats.totalAdopte },
            },
            "kpi-amendements-taux": {
                data: { label: "taux d'adoption", value: `${amendementStats.tauxAdoption}%` },
            },
        };
    },
    blocks: [
        { type: "card", colSpan: 1, config: card("kpi-amendements-deposes") },
        { type: "card", colSpan: 1, config: card("kpi-amendements-adoptes") },
        { type: "card", colSpan: 1, config: card("kpi-amendements-taux") },
    ],
});
