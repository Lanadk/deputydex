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
