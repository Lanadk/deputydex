import { formatNombreFr } from "@/app/_shared/utils/number";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE } from "@/app/_shared/seo/seo.config";

/**
 * Titres et descriptions des pages qui visent les recherches générales (« députés français »,
 * « députés Assemblée nationale », « liste des députés ») : le nombre de députés en exercice y est
 * annoncé, c'est ce que cherche celui qui tape ces mots. Sans chiffre (base injoignable), on retombe
 * sur les textes par défaut plutôt que d'annoncer un nombre faux.
 */

/** Titre de la page liste (et son titre visible) : « Les 574 députés français de l'Assemblée nationale ». */
export function listeDeputesTitle(total: number | null): string {
    return total ? `Les ${total} députés français de l'Assemblée nationale` : "Députés";
}

export function listeDeputesDescription(total: number | null, legislature: number | null): string {
    if (!total) {
        return "Explorez l'intégralité des députés français de l'Assemblée nationale : groupes, activité parlementaire, votes et statistiques.";
    }
    const sous = legislature ? ` (${legislature}e législature)` : "";
    return `Liste complète des ${total} députés français de l'Assemblée nationale${sous} : trouvez un député par son nom ou son groupe parlementaire, puis consultez ses votes, sa présence et ses amendements.`;
}

/** Titre de l'accueil : même promesse que la liste, avec le nom du site (`title.absolute`, sans gabarit). */
export function accueilTitle(total: number | null): string {
    return total ? `Députédex — les ${total} députés français de l'Assemblée nationale, leurs votes et statistiques` : DEFAULT_TITLE;
}

export function accueilDescription(total: number | null): string {
    if (!total) return DEFAULT_DESCRIPTION;
    return `Les ${total} députés français de l'Assemblée nationale : groupes parlementaires, scrutins, votes et statistiques, d'après les données publiques, dans une interface claire et neutre.`;
}

/** Titre de la page des groupes (et son titre visible) : « Les 11 groupes parlementaires de l'Assemblée nationale ». */
export function listeGroupesTitle(total: number | null): string {
    if (!total) return "Groupes parlementaires";
    return total === 1 ? "Le groupe parlementaire de l'Assemblée nationale" : `Les ${total} groupes parlementaires de l'Assemblée nationale`;
}

export function listeGroupesDescription(total: number | null): string {
    const nombre = total ? `Les ${total} groupes parlementaires` : "Les groupes parlementaires";
    return `${nombre} de l'Assemblée nationale : découvrez leurs membres, leurs présidents, leur poids dans l'hémicycle et leurs positions politiques.`;
}

/** Entier à la française, séparateur de milliers compris. */
const nombreFr = (n: number): string => formatNombreFr(n, { max: 0 });

/** Titre de la page scrutins (et son titre visible) : « Les 1 234 scrutins de l'Assemblée nationale ». */
export function listeScrutinsTitle(total: number | null): string {
    if (!total) return "Scrutins";
    return total === 1 ? "Le scrutin de l'Assemblée nationale" : `Les ${nombreFr(total)} scrutins de l'Assemblée nationale`;
}

export function listeScrutinsDescription(total: number | null, legislature: number | null): string {
    const nombre = total ? `Les ${nombreFr(total)} scrutins` : "Les scrutins";
    const sous = legislature ? ` (${legislature}e législature)` : "";
    return `${nombre} de l'Assemblée nationale${sous} : résultat de chaque vote, position de chaque groupe et de chaque député, motions de censure et votes solennels.`;
}

/** Sous-titre de la page scrutins : l'annonce du nombre, puis l'explication du filtre par défaut. */
export function listeScrutinsSubtitle(total: number | null): string {
    const debut = total
        ? `Tous les votes de l'Assemblée nationale, ${nombreFr(total)} scrutins sous la législature en cours : `
        : "Les votes de l'Assemblée nationale : ";
    return `${debut}résultat de chaque scrutin et position de chaque groupe et de chaque député. Par défaut, seuls les scrutins importants sont affichés : scrutins solennels, motions de censure et votes sur l'ensemble d'un texte.`;
}

/** Titre de la page hémicycle : « L'hémicycle de l'Assemblée nationale, les 574 députés siège par siège ». */
export function hemicycleTitle(deputes: number | null): string {
    return deputes
        ? `L'hémicycle de l'Assemblée nationale, les ${deputes} députés siège par siège`
        : "L'hémicycle de l'Assemblée nationale";
}

export function hemicycleDescription(deputes: number | null, groupes: number | null): string {
    const qui = deputes ? `Les ${deputes} députés français` : "Les députés français";
    const repartis = groupes ? `, répartis en ${groupes} groupes parlementaires` : "";
    return `${qui} de l'Assemblée nationale, siège par siège${repartis} : effectifs, présidences, présence et rémunération estimée de chaque député.`;
}

/** Accroche de la page hémicycle, avant l'explication des commandes. */
export function hemicycleSubtitle(deputes: number | null, groupes: number | null): string {
    const accroche = deputes
        ? `Les ${deputes} députés français de l'Assemblée nationale, siège par siège${groupes ? `, répartis en ${groupes} groupes parlementaires` : ""}. `
        : "";
    return `${accroche}Chaque carte est un siège, regroupé par groupe parlementaire. Choisis un groupe pour le mettre en relief, active le mode coalition pour en additionner plusieurs, ou colore les sièges selon la présence ou la rémunération estimée de chaque député.`;
}

/** Titre de la page législatures : « Les 4 législatures couvertes par Députédex ». */
export function legislaturesTitle(total: number | null): string {
    if (!total) return "Législatures";
    return total === 1 ? "La législature couverte par Députédex" : `Les ${total} législatures couvertes par Députédex`;
}

export function legislaturesDescription(total: number | null): string {
    const couvertes = total ? `les ${total} législatures couvertes` : "les législatures couvertes";
    return `Ce qu'est une législature, qui gouverne et qui préside l'Assemblée nationale : chronologie des gouvernements et des présidences, organigramme et chiffres clés, pour ${couvertes}.`;
}

export function legislaturesSubtitle(total: number | null): string {
    const debut = total ? `Les ${total} législatures couvertes par Députédex : ` : "Les législatures couvertes par Députédex : ";
    return `${debut}ce qu'est une législature, qui gouverne et qui préside l'Assemblée, la chronologie et l'organisation des institutions.`;
}

/** Titre de la page classement : « Classement des 574 députés et des 11 groupes parlementaires ». */
export function classementTitle(deputes: number | null, groupes: number | null): string {
    if (!deputes) return "Classement";
    return groupes
        ? `Classement des ${deputes} députés et des ${groupes} groupes parlementaires`
        : `Classement des ${deputes} députés`;
}

export function classementDescription(deputes: number | null, groupes: number | null): string {
    const qui = deputes
        ? `les ${deputes} députés${groupes ? ` et les ${groupes} groupes` : ""}`
        : "les députés et les groupes";
    return `Qui est le plus actif à l'Assemblée nationale ? Classement de ${qui} par score d'activité sur la législature, au global ou thème par thème.`;
}

export function classementSubtitle(): string {
    return "Qui est le plus actif à l'Assemblée nationale ? Les députés et les groupes classés par score d'activité sur la législature, au global ou thème par thème. Le score sur 100 est le pourcentage de députés devancés.";
}