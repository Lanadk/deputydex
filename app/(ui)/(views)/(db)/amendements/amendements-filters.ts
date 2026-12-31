import { getGroupFullLabel } from "@lanadk/deputydex-ui/theme";
import { TOUS } from "@/app/(ui)/components/debats/filtres-options";
import { formatNombreFr } from "@/app/_shared/utils/number";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import type { AmendementOptionsDTO } from "@/app/contracts/api.types";

export const ISSUE_OPTIONS = [
    { value: TOUS, label: "Toutes" },
    { value: "adopte", label: "Adopté" },
    { value: "rejete", label: "Rejeté" },
    { value: "retire", label: "Retiré" },
    { value: "tombe", label: "Tombé" },
    { value: "non_soutenu", label: "Non soutenu" },
    { value: "irrecevable", label: "Irrecevable" },
    { value: "en_cours", label: "En attente ou sans issue connue" },
];

export const INSTANCE_OPTIONS = [
    { value: TOUS, label: "Partout" },
    { value: "seance", label: "En séance publique" },
    { value: "commission", label: "En commission" },
];

const withCount = (label: string, amendements: number) => `${label} (${formatNombreFr(amendements, { max: 0 })})`;

/** Dossiers et auteurs portent leur nombre d'amendements ; le nom d'un groupe remplit déjà le champ. */
export function filterOptions({ dossiers, groupes, auteurs }: AmendementOptionsDTO) {
    return {
        dossiers: dossiers.map(({ uid, titre, amendements }) => ({
            value: uid, label: withCount(titre ? capitalizeFirst(titre) : uid, amendements),
        })),
        groupes: groupes
            .map(({ code }) => ({ value: code, label: getGroupFullLabel(code) }))
            .sort((a, b) => a.label.localeCompare(b.label, "fr")),
        auteurs: auteurs.map(({ uid, nom, amendements }) => ({ value: uid, label: withCount(nom, amendements) })),
    };
}
