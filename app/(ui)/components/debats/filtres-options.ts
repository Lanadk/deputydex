import { getGroupFullLabel } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import type { DeputeListItemDTO } from "@/app/domains/deputes/dto/depute-list-item.dto";
import type { LegislatureDTO } from "@/app/domains/legislatures/dto/legislature.dto";

/** Valeur « pas de filtre » des listes déroulantes. */
export const TOUS = "tous";
export const choix = (value: string) => (value === TOUS ? "" : value);

/** Du mois le plus récent de la législature à son premier. */
export function moisDe({ startDate, endDate }: LegislatureDTO) {
    if (!startDate) return [];
    const fin = endDate ? new Date(endDate) : new Date();
    const debut = startDate.slice(0, 7);
    const mois: { value: string; label: string }[] = [];
    for (
        let d = new Date(Date.UTC(fin.getUTCFullYear(), fin.getUTCMonth(), 1));
        d.toISOString().slice(0, 7) >= debut;
        d.setUTCMonth(d.getUTCMonth() - 1)
    ) {
        const label = d.toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
        mois.push({ value: d.toISOString().slice(0, 7), label: capitalizeFirst(label) });
    }
    return mois;
}

export function groupeOptions(deputes: DeputeListItemDTO[]) {
    const groupes = [...new Set(deputes.flatMap((d) => d.groupeCode ?? []))]
        .map((code) => ({ value: code, label: getGroupFullLabel(code) }))
        .sort((a, b) => a.label.localeCompare(b.label, "fr"));
    return [{ value: TOUS, label: "Tous les groupes" }, ...groupes];
}

export function deputeOptions(deputes: DeputeListItemDTO[]) {
    const tries = [...deputes]
        .sort((a, b) => (a.nom ?? "").localeCompare(b.nom ?? "", "fr"))
        .map((d) => ({ value: d.uid, label: `${d.nom ?? ""} ${d.prenom ?? ""}`.trim() }));
    return [{ value: TOUS, label: "Tous les députés" }, ...tries];
}
