import { Landmark } from "lucide-react";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { dossierHref } from "@/app/(ui)/components/dossiers/dossier-href";
import { formatDateOnlyFr } from "@/app/_shared/utils/date";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import type { DeputeDossierContributionDTO } from "@/app/contracts/api.types";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, ExpandableCardListConfig } from "@/app/(ui)/section-engine";
import type { DeputeParams } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/depute-params.types";
/** Contribution forte (voir GLOSSARY.md) : auteur du texte ou rapporteur — tout sauf de la co-signature. */
function hasStrongRole(r: DeputeDossierContributionDTO): boolean {
    return r.isAuteurTexte || r.rapporteurs.length > 0;
}

function roleBadges(r: DeputeDossierContributionDTO): string[] {
    const texte = r.isAuteurTexte ? ["Auteur du texte"] : r.isCosignataireTexte ? ["Co-signataire du texte"] : [];
    const rapporteurs = r.rapporteurs.map((rap) => `${capitalizeFirst(rap.type ?? "rapporteur")} · ${rap.etape}`);
    return [...texte, ...rapporteurs];
}

/** Affichage seulement : le chargement du dÃ©tail (`loadItems`) est branchÃ© dans la section. */
const DEPUTE_DOSSIER_LIST_REGISTRY = {
    "depute-dossiers-list": {
        title: "Dossiers législatifs",
        subtitle: "Textes sur lesquels ce député a déposé ou co-signé des amendements, été rapporteur, auteur ou co-signataire",
        pageSize: 5,
        searchPlaceholder: "Rechercher un dossier",
        emptyLabel: "Aucune contribution à un dossier législatif sur cette législature.",
        noMatchLabel: "Aucun dossier ne correspond à ces critères.",
        countLabel: (n) => `${n} dossier(s)`,
        getSearchText: (r) => r.titre,
        getRowKey: (r) => r.dossierUid,
        sortOptions: [
            // Ordre serveur (repository : auteur/rapporteur, puis déposés, puis co-signatures) ; tri stable.
            { value: "implication", label: "Implication", compare: () => 0 },
            { value: "deposes", label: "Amendements déposés", compare: (a, b) => b.nbDeposes - a.nbDeposes },
            { value: "adoptes", label: "Amendements adoptés", compare: (a, b) => b.nbAdoptes - a.nbAdoptes },
            {
                value: "recent",
                label: "Activité récente",
                compare: (a, b) => (b.derniereActivite ?? "").localeCompare(a.derniereActivite ?? ""),
            },
        ],
        toggles: [
            {
                id: "sans-cosignature-seule",
                label: "Masquer les co-signatures seules",
                // Co-signer un amendement ou le texte : contribution faible, masquée par défaut.
                keep: (r) => r.nbDeposes > 0 || hasStrongRole(r),
                defaultChecked: true,
            },
        ],
        toCard: (r) => ({
            title: r.titre,
            href: dossierHref(r.dossierUid),
            subtitle: r.procedure,
            badges: roleBadges(r),
            stats: [
                { label: "déposés", value: r.nbDeposes },
                { label: "adoptés", value: r.nbAdoptes },
                { label: "co-signés", value: r.nbCosignes },
            ],
            itemsLabel: "Amendements déposés",
            emptyLabel: "Aucun amendement déposé par ce député sur ce dossier.",
        }),
    },
} satisfies Record<string, RegistryEntry<Omit<ExpandableCardListConfig<DeputeDossierContributionDTO>, "loadItems">>>;

const dossierList = makeRegistryHelper(DEPUTE_DOSSIER_LIST_REGISTRY, "ExpandableCardListConfig");

export const DEPUTE_DOSSIERS_SECTION = defineSection({
    id: "dossiers-legislatifs",
    label: "Dossiers législatifs",
    icon: Landmark,
    description: "Les textes de loi auxquels ce député a contribué sur cette législature : amendements déposés, adoptés ou co-signés, rôle de rapporteur ou d'auteur",
    cols: 4,
    lazy: true,
    fetch: async ({ uid, legislature }: DeputeParams) => {
        // Une section en échec bloquerait toute la fiche (useFetchSectionData ne gère pas
        // les rejets) : on retombe sur une liste vide plutôt que de figer la page.
        const dossiers = await deputesGateway
            .getDeputeDossierContributions(uid, legislature)
            .catch((error) => {
                console.error("Dossiers législatifs indisponibles :", error);
                return [];
            });
        return { "depute-dossiers-list": dossiers };
    },
    blocks: [
        {
            type: "expandable-card-list",
            colSpan: 4,
            config: {
                ...dossierList("depute-dossiers-list"),
                loadItems: async (r, { uid, legislature }) => {
                    const amendements = await deputesGateway.getDeputeDossierAmendements(
                        uid,
                        legislature,
                        r.dossierUid
                    );
                    return amendements.map((a) => ({
                        id: a.uid,
                        label: a.numero ? `n° ${a.numero}` : "Amendement",
                        group: a.texte.libelle,
                        context: a.division,
                        status: a.statut,
                        tone: a.isAdopte ? "success" : "neutral",
                        date: formatDateOnlyFr(a.dateDepot),
                        summary: a.exposeSommaire,
                        href: `/amendements/${a.uid}`,
                    }));
                },
            },
        },
    ],
});
