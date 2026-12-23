import { MessagesSquare } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ExpandableCardListConfig, RegistryEntry } from "@/app/(ui)/section-engine";
import { questionsGateway } from "@/app/(ui)/gateways/questions/questions.gateway";
import { questionTexteToItems, questionToCard } from "@/app/(ui)/_shared/adapter/debats-card.adapter";
import type { QuestionItemDTO } from "@/app/domains/questions/dto/questions-liste.dto";
import type { DeputeParams } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/depute-params.types";

const LISTES = {
    "depute-questions-list": {
        title: "Ses questions et les réponses",
        pageSize: 5,
        searchPlaceholder: "Rechercher un sujet ou un ministère",
        emptyLabel: "Aucune question posée sur cette législature.",
        noMatchLabel: "Aucune question ne correspond à ces critères.",
        countLabel: (n) => `${n} question(s)`,
        getSearchText: (q) => [q.sujet, q.rubrique, q.ministere].filter(Boolean).join(" "),
        getRowKey: (q) => q.uid,
        sortOptions: [
            // Ordre du serveur (plus récente en tête) ; le tri est stable.
            { value: "recentes", label: "Plus récentes", compare: () => 0 },
            { value: "anciennes", label: "Plus anciennes", compare: (a, b) => (a.date ?? "").localeCompare(b.date ?? "") },
        ],
        toggles: [{ id: "sans-reponse", label: "Sans réponse seulement", keep: (q) => !q.repondue }],
        toCard: (q) => questionToCard(q, { avecAuteur: false }),
    },
} satisfies Record<string, RegistryEntry<Omit<ExpandableCardListConfig<QuestionItemDTO>, "loadItems">>>;

const liste = makeRegistryHelper(LISTES, "ExpandableCardListConfig");

export const DEPUTE_QUESTIONS_LISTE_SECTION = defineSection({
    id: "questions-reponses",
    label: "Questions et réponses",
    icon: MessagesSquare,
    description: "Le texte des questions posées par ce député et les réponses du Gouvernement",
    cols: 4,
    lazy: true,
    fetch: async ({ uid, legislature }: DeputeParams) => ({
        "depute-questions-list": await questionsGateway.getDeputeQuestionsListe(uid, legislature),
    }),
    blocks: [
        {
            type: "expandable-card-list",
            colSpan: 4,
            config: {
                ...liste("depute-questions-list"),
                loadItems: async (q) => questionTexteToItems(await questionsGateway.getQuestionTexte(q.uid)),
            },
        },
    ],
});
