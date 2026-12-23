import { Mic } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ExpandableCardListConfig, RegistryEntry } from "@/app/(ui)/section-engine";
import { debatsGateway } from "@/app/(ui)/gateways/debats/debats.gateway";
import { debatToCard, paroleToItem } from "@/app/(ui)/_shared/adapter/debats-card.adapter";
import type { DebatDTO } from "@/app/domains/debats/dto/debats.dto";
import type { DeputeParams } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/depute-params.types";

const LISTES = {
    "depute-debats-list": {
        title: "Ses prises de parole",
        subtitle: "Débats en séance publique où ce député a parlé, hors interruptions et présidence de séance",
        pageSize: 5,
        searchPlaceholder: "Rechercher un débat",
        emptyLabel: "Aucune prise de parole en séance sur cette législature.",
        noMatchLabel: "Aucun débat ne correspond à cette recherche.",
        countLabel: (n) => `${n} débat(s)`,
        getSearchText: (d) => d.titre ?? "",
        getRowKey: (d) => d.id,
        sortOptions: [
            // Ordre du serveur (plus récent en tête) ; le tri est stable.
            { value: "recents", label: "Plus récents", compare: () => 0 },
            { value: "anciens", label: "Plus anciens", compare: (a, b) => a.jour.localeCompare(b.jour) },
            { value: "paroles", label: "Ses plus longues interventions", compare: (a, b) => b.paragraphes - a.paragraphes },
        ],
        toCard: debatToCard,
    },
} satisfies Record<string, RegistryEntry<Omit<ExpandableCardListConfig<DebatDTO>, "loadItems">>>;

const liste = makeRegistryHelper(LISTES, "ExpandableCardListConfig");

export const DEPUTE_PRISES_DE_PAROLE_SECTION = defineSection({
    id: "prises-de-parole",
    label: "Prises de parole",
    icon: Mic,
    description: "Ce que ce député a dit dans l'hémicycle, débat par débat, d'après les comptes rendus des séances",
    cols: 4,
    lazy: true,
    fetch: async ({ uid, legislature }: DeputeParams) => ({
        "depute-debats-list": await debatsGateway.getDeputeDebats(uid, legislature),
    }),
    blocks: [
        {
            type: "expandable-card-list",
            colSpan: 4,
            config: {
                ...liste("depute-debats-list"),
                loadItems: async (debat, { uid, legislature }) =>
                    (await debatsGateway.getDeputeParoles(uid, legislature, debat.id)).map(paroleToItem),
            },
        },
    ],
});
