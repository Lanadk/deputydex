/** La section des « Chiffres clés » qui montre chaque statistique portant sur toute l'Assemblée. La première règle qui convient l'emporte. */
const PAGES: [RegExp, string][] = [
    [/^acteurs\.remuneration-simulation/, "remuneration-deputes#remuneration-simulation"],
    [/^groupes\.remuneration-retenues$/, "remuneration-deputes#remuneration-retenues"],
    [/^groupes\.remuneration$/, "remuneration-deputes#remuneration-groupes"],
    [/^acteurs\.age-/, "age-des-deputes"],
    [/\.parite$/, "femmes-assemblee"],
    [/^acteurs\.professions/, "categories-socio-pro"],
    [/^acteurs\.presence-moyenne-(?:taux|jours)-annee-/, "participation-presence#presence-annees"],
    [/^acteurs\.presence-moyenne-(?:journaliere|deputes-presents|jour-semaine)$/, "participation-presence#presence-rythme"],
    [/^(?:acteurs|legislatures)\.presence|^classement\.presence$/, "participation-presence#presence-vue-ensemble"],
    [/^groupes\.effectifs$/, "effectifs-groupes"],
    [/^groupes\.cumul-mandats$/, "cumul-mandats"],
    [/^groupes\.cohesion-evolution/, "cohesion-groupes#cohesion-groupes-evolution"],
    [/^groupes\.cohesion/, "cohesion-groupes"],
    [/^groupes\.expression-votes$/, "expression-votes"],
    [/^groupes\.(?:bilan-votes|presents-absents|scrutins-participes)/, "positions-de-vote#positions-de-vote-bilan"],
    [/^groupes\.positions-de-vote$|^votes\.|^scrutins\.total$/, "positions-de-vote"],
    [/^groupes\.participation-evolution/, "participation-presence#participation-presence-evolution-groupe"],
    [/^scrutins\.participation$/, "participation-presence#participation-presence-evolution"],
    [/^(?:groupes|classement)\.participation$/, "participation-presence"],
    [/^groupes\.presence/, "participation-presence#presence-groupes"],
    [/^legislatures\.questions-(?:reponses|delai|attente)/, "questions-gouvernement#questions-reponses"],
    [/^legislatures\.questions-groupes/, "questions-gouvernement#questions-groupes"],
    [/^legislatures\.questions-deputes/, "questions-gouvernement#questions-classement"],
    [/^legislatures\.questions/, "questions-gouvernement"],
    [/^legislatures\.amendements-groupes/, "amendements#amendements-groupes"],
    [/^legislatures\.amendements-(?:deputes|rapporteurs)/, "amendements#amendements-deputes"],
    [/^legislatures\.amendements-dossiers$/, "amendements#amendements-textes"],
    [/^legislatures\.amendements-cosignatures$/, "amendements#amendements-collaborations"],
    [/^legislatures\.amendements/, "amendements"],
    [/^legislatures\.paroles-(?:orateurs|gouvernement)/, "prises-de-parole#paroles-orateurs"],
    [/^legislatures\.paroles/, "prises-de-parole"],
];

/** La section de la fiche (député ou groupe) qui montre chaque statistique portant sur un seul d'entre eux. */
const SECTIONS: [RegExp, string][] = [
    [/^acteurs\.remuneration/, "remuneration"],
    [/^acteurs\.questions/, "questions"],
    [/^acteurs\.mandats$/, "mandats"],
    [/^acteurs\.presence-scrutins/, "participation-scrutins"],
    [/^acteurs\.presence-(?:sources|annee)/, "presence-sources"],
    [/^acteurs\.presence(?:-jours-mensuels)?$/, "presence-mois"],
    [/^acteurs\.presence/, "presence-synthese"],
    [/^groupes\.parite$/, "groupe-composition"],
    [/^groupes\.cohesion/, "votes-cohesion"],
    [/^groupes\.bilan-votes/, "votes-bilan"],
    [/^groupes\.participation/, "comportement-politique"],
    [/^groupes\.presence/, "presence"],
];

/** Absente : la fiche s'ouvre en haut. */
export const statisticSection = (id: string): string | undefined => SECTIONS.find(([pattern]) => pattern.test(id))?.[1];

/** La page du site où lire la statistique ; à défaut, l'explorateur où la retrouver. */
export function statisticPage(id: string): string {
    const page = PAGES.find(([pattern]) => pattern.test(id))?.[1];
    return page ? `/statistics/chiffres-cles/${page}` : "/statistics/avance";
}
