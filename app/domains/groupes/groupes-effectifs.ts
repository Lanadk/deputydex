import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";
import { isNonInscrit } from "@/app/domains/groupes/constants/groupe-ordre-hemicycle.constants";

/**
 * Effectifs d'une législature d'après ses cartes de groupes : nombre de députés (non-inscrits compris)
 * et nombre de groupes (non-inscrits exclus : ils ne forment pas un groupe). Vaut pour n'importe quelle
 * législature, pas seulement la courante.
 */
export function effectifsDesGroupes(cartes: GroupeCardDTO[]): { deputes: number; groupes: number } {
    return {
        deputes: cartes.reduce((somme, groupe) => somme + groupe.groupeCountMembers, 0),
        groupes: cartes.filter((groupe) => !isNonInscrit(groupe.groupeCode)).length,
    };
}