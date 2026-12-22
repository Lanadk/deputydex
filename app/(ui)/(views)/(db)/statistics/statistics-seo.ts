/**
 * Titres et descriptions des pages Statistiques : trois entrées (hub, chiffres clés, mode avancé), chacune
 * annonce ce qu'on y trouve. Le nombre de thèmes est celui du registre (thèmes qui ont une page).
 */

export function statistiquesTitle(): string {
    return "Statistiques de l'Assemblée nationale";
}

/**
 * « plus de 70 statistiques » pour 78 : arrondi à la dizaine inférieure, comme sur l'accueil, pour que la
 * phrase reste vraie quand le catalogue grandit. Sous 10, le nombre exact.
 */
export function libelleStatistiques(total: number): string {
    if (total < 10) return `${total} statistique${total > 1 ? "s" : ""}`;
    const arrondi = Math.floor(total / 10) * 10;
    return `${arrondi === total ? "" : "plus de "}${arrondi} statistiques`;
}

export function statistiquesDescription(themes: number, statistiques: number): string {
    return `Les grands chiffres de l'Assemblée nationale expliqués simplement en ${themes} thèmes, ou ${libelleStatistiques(statistiques)} à explorer en détail : votes, scrutins, groupes parlementaires.`;
}

export function chiffresClesTitle(themes: number): string {
    return `Chiffres clés de l'Assemblée nationale : ${themes} thèmes`;
}

export function chiffresClesDescription(themes: number): string {
    return `${themes} thèmes pour comprendre l'Assemblée nationale en chiffres : parité, âge des députés, cohésion des groupes, participation aux votes et évolutions depuis plusieurs législatures.`;
}

export function statistiquesAvanceesTitle(): string {
    return "Statistiques avancées de l'Assemblée nationale";
}

export function statistiquesAvanceesDescription(statistiques: number): string {
    return `Explorez, comparez et exportez ${libelleStatistiques(statistiques)} de l'Assemblée nationale : votes, scrutins et dynamique des groupes parlementaires, entre groupes, législatures ou députés.`;
}