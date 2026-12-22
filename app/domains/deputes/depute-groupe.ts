import { DeputeListItemDTO } from "@/app/domains/deputes/dto/depute-list-item.dto";

/**
 * Députés d'un groupe, dans l'ordre alphabétique (nom, puis prénom). L'ordre est une règle métier :
 * il est posé ici, pas dans la requête ni dans l'affichage.
 */
export function deputesDuGroupe(deputes: DeputeListItemDTO[], groupeCode: string): DeputeListItemDTO[] {
    return deputes
        .filter((depute) => depute.groupeCode === groupeCode)
        .sort(
            (a, b) =>
                (a.nom ?? "").localeCompare(b.nom ?? "", "fr") || (a.prenom ?? "").localeCompare(b.prenom ?? "", "fr")
        );
}
