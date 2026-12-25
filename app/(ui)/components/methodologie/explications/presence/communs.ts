import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { Choix, EtapeCalcul, VueFigure } from "@/app/(ui)/components/methodologie/explication.types";

/** Ce que plusieurs graphiques de présence partagent : étapes, choix et limites. */

export const jours = (vue: Extract<VueFigure, { type: "jours" }>["vue"]): VueFigure => ({ type: "jours", vue });

export const scrutins = (vue: Extract<VueFigure, { type: "scrutins" }>["vue"]): VueFigure => ({ type: "scrutins", vue });

export const VALIDATION = "Validé le 8 décembre 2026 par des tests et un recoupement avec le site de l'Assemblée";

export const SEANCES: EtapeCalcul = {
    titre: "Repérer les séances tenues",
    texte: "Un compte rendu publié ou un scrutin public prouve qu'une séance a eu lieu.",
    code: { fichier: CALCUL_SQL.presenceJour, passage: "seances-tenues" },
    figure: jours("seances"),
};

export const ATTENDUS: EtapeCalcul = {
    titre: "Savoir quand il est attendu",
    texte: "Séance avec au moins un scrutin (hors motion de censure), ou réunion d'un organe dont il est membre.",
    code: { fichier: CALCUL_SQL.presenceJour, passage: "jours-attendus" },
    figure: jours("attendus"),
};

export const PRESENTS: EtapeCalcul = {
    titre: "Chercher une trace de sa présence",
    texte: "Vote en personne, prise de parole, présidence de séance ou présence notée en réunion.",
    code: { fichier: CALCUL_SQL.presenceJour, passage: "jours-presents" },
    figure: jours("presents"),
};

export const COMMUNES = [SEANCES, ATTENDUS, PRESENTS];

export const VOTES: EtapeCalcul = {
    titre: "Trier ses votes",
    texte: "Chaque jour, les votes en personne sont séparés des votes par délégation.",
    code: { fichier: CALCUL_SQL.votesJour, passage: "tri-des-votes" },
    figure: scrutins("tous"),
};

export const SANS_MOC: EtapeCalcul = {
    titre: "Écarter les motions de censure",
    texte: "Elles ne comptent ni dans ses votes, ni dans le total des scrutins.",
    code: { fichier: CALCUL_SQL.scrutinsJour, passage: "scrutins-hors-censure" },
    figure: scrutins("hors-censure"),
};

export const EN_JOURS: Choix = {
    question: "Pourquoi compter en jours et non en scrutins ?",
    reponse: "Une journée de budget peut compter des centaines de scrutins. En jours, votes, débats et commissions sont à la même échelle.",
};

export const SANS_DELEGATION: Choix = {
    question: "Pourquoi une délégation n'est-elle pas une présence ?",
    reponse: "C'est un collègue qui vote : le député n'est pas en séance. Cela concerne {delegations} votes sur {votes} sur les législatures {legislatures} (données au {donneesAu}).",
    cle: { valeur: "{partDelegations}", legende: "des votes sont émis par un collègue" },
};

export const SEANCES_SANS_VOTE: Choix = {
    question: "Pourquoi les séances de questions au Gouvernement ne comptent-elles pas ?",
    reponse: "Sans scrutin, seuls les orateurs sont visibles, alors que l'hémicycle est souvent plein. Compter ces jours reviendrait à déclarer absents, à tort, {partInvisible} des députés. Jours concernés : {joursSansScrutin} (données au {donneesAu}).",
    cle: { valeur: "{orateurs} / {effectif}", legende: "députés visibles en moyenne un jour sans vote" },
};

export const PAS_L_AGENDA: Choix = {
    question: "Pourquoi ne pas partir de l'agenda ?",
    reponse: "Il marque « Confirmé » des séances qui n'ont pas eu lieu, comme le 18 décembre 2024 après la censure du Gouvernement, et contient les séances à venir.",
    cle: { valeur: "{joursNonTenus} jours", legende: "annoncés mais jamais tenus en {legislature} législature (données au {donneesAu})" },
};

export const CENSURE: Choix = {
    question: "Pourquoi les motions de censure sont-elles traitées à part ?",
    reponse: "Seuls les votes « pour » y sont enregistrés (article 49 de la Constitution). Ne pas la voter est un choix politique, pas une absence. La voter reste une preuve de présence.",
};

export const GOUVERNEMENT: Choix = {
    question: "Que se passe-t-il quand un député devient ministre ?",
    reponse: "Il n'est plus attendu dès sa nomination, même si son mandat ne prend fin qu'un mois plus tard. S'il quitte le Gouvernement avant, il est de nouveau attendu dès le lendemain.",
};

export const REUNIONS: Choix = {
    question: "Quelles réunions comptent ?",
    reponse: "Les réunions confirmées, déjà tenues et dotées d'une liste de présence. Une réunion saisie deux fois n'est comptée qu'une fois.",
};

export const BORNE_BASSE = "Un député assis en séance qui ne vote pas et ne parle pas n'est pas vu.";

export const CIRCONSCRIPTION = "Le travail en circonscription n'est pas mesuré.";
