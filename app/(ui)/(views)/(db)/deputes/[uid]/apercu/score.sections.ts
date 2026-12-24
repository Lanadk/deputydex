import { Trophy } from "lucide-react";
import { composantesToBreakdownItems } from "@/app/(ui)/_shared/adapter/score.adapter";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { CardConfig, RegistryEntry } from "@/app/(ui)/section-engine";
import { LECTURE_SCORE_DEPUTE } from "@/app/(ui)/(views)/(db)/deputes/[uid]/apercu/score";
import type { DeputeParams } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/depute-params.types";

const CARDS = {
    "detail-score": { displayType: "score-breakdown-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");

/** Le détail du score en section : la page de méthodologie le montre tel que la fiche le calcule. */
export const DEPUTE_SCORE_SECTION = defineSection({
    id: "score-detail",
    label: "Score d'activité",
    icon: Trophy,
    cols: 1,
    fetch: async ({ uid, legislature }: DeputeParams) => {
        const score = await deputesGateway.getDeputeScore(uid, legislature);
        return {
            "detail-score": {
                data: {
                    title: TITRES_GRAPHIQUES["score-d-activite"],
                    items: composantesToBreakdownItems(score.composantes),
                    footer: LECTURE_SCORE_DEPUTE,
                },
            },
        };
    },
    blocks: [{ type: "card", colSpan: 1, config: card("detail-score"), comprendre: "score-d-activite" }],
});
