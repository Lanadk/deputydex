import { REGLES_PRESENCE } from "@/app/(ui)/components/methodologie/regles/presence";
import { REGLES_VOTES } from "@/app/(ui)/components/methodologie/regles/votes";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { Choix, EtapeCalcul, ExplicationGraphique, VueFigure } from "@/app/(ui)/components/methodologie/explication.types";
import {
    F_COMPARAISON,
    F_DEPUTE_ANNEE_MANDAT,
    F_DEPUTE_COMMISSION,
    F_DEPUTE_JOURS_MOIS,
    F_DEPUTE_SCRUTINS,
    F_DEPUTE_SCRUTINS_MOIS,
    F_DEPUTE_SEANCE,
    F_DEPUTE_SOURCES,
    F_DEPUTE_TAUX,
    F_DEPUTE_TAUX_MOIS,
} from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence.formules";

/**
 * Graphiques de l'onglet « Activité et présence » d'une fiche député. Les règles
 * et leurs raisons viennent des fichiers SQL et du README `presence` de
 * `deputydex-data` : toute évolution là-bas doit se refléter ici.
 */

const jours = (vue: Extract<VueFigure, { type: "jours" }>["vue"]): VueFigure => ({ type: "jours", vue });
const scrutins = (vue: Extract<VueFigure, { type: "scrutins" }>["vue"]): VueFigure => ({ type: "scrutins", vue });

const VALIDATION = "Validé le 8 décembre 2026 par des tests et un recoupement avec le site de l'Assemblée";

// ── Étapes communes ──────────────────────────────────────────────────────────

const SEANCES: EtapeCalcul = {
    titre: "Repérer les séances tenues",
    texte: "Un compte rendu publié ou un scrutin public prouve qu'une séance a eu lieu.",
    code: { fichier: CALCUL_SQL.presenceJour, passage: "seances-tenues" },
    figure: jours("seances"),
};
const ATTENDUS: EtapeCalcul = {
    titre: "Savoir quand il est attendu",
    texte: "Séance avec au moins un scrutin (hors motion de censure), ou réunion d'un organe dont il est membre.",
    code: { fichier: CALCUL_SQL.presenceJour, passage: "jours-attendus" },
    figure: jours("attendus"),
};
const PRESENTS: EtapeCalcul = {
    titre: "Chercher une trace de sa présence",
    texte: "Vote en personne, prise de parole, présidence de séance ou présence notée en réunion.",
    code: { fichier: CALCUL_SQL.presenceJour, passage: "jours-presents" },
    figure: jours("presents"),
};
const COMMUNES = [SEANCES, ATTENDUS, PRESENTS];

const VOTES: EtapeCalcul = {
    titre: "Trier ses votes",
    texte: "Chaque jour, les votes en personne sont séparés des votes par délégation.",
    code: { fichier: CALCUL_SQL.votesJour, passage: "tri-des-votes" },
    figure: scrutins("tous"),
};
const SANS_MOC: EtapeCalcul = {
    titre: "Écarter les motions de censure",
    texte: "Elles ne comptent ni dans ses votes, ni dans le total des scrutins.",
    code: { fichier: CALCUL_SQL.scrutinsJour, passage: "scrutins-hors-censure" },
    figure: scrutins("hors-censure"),
};

// ── Choix communs ────────────────────────────────────────────────────────────

const EN_JOURS: Choix = {
    question: "Pourquoi compter en jours et non en scrutins ?",
    reponse: "Une journée de budget peut compter des centaines de scrutins. En jours, votes, débats et commissions sont à la même échelle.",
};
const SANS_DELEGATION: Choix = {
    question: "Pourquoi une délégation n'est-elle pas une présence ?",
    reponse: "C'est un collègue qui vote : le député n'est pas en séance. Cela concerne {delegations} votes sur {votes} sur les législatures {legislatures} (données au {donneesAu}).",
    cle: { valeur: "{partDelegations}", legende: "des votes sont émis par un collègue" },
};
const SEANCES_SANS_VOTE: Choix = {
    question: "Pourquoi les séances de questions au Gouvernement ne comptent-elles pas ?",
    reponse: "Sans scrutin, seuls les orateurs sont visibles, alors que l'hémicycle est souvent plein. Compter ces jours reviendrait à déclarer absents, à tort, {partInvisible} des députés. Jours concernés : {joursSansScrutin} (données au {donneesAu}).",
    cle: { valeur: "{orateurs} / {effectif}", legende: "députés visibles en moyenne un jour sans vote" },
};
const PAS_L_AGENDA: Choix = {
    question: "Pourquoi ne pas partir de l'agenda ?",
    reponse: "Il marque « Confirmé » des séances qui n'ont pas eu lieu, comme le 18 décembre 2024 après la censure du Gouvernement, et contient les séances à venir.",
    cle: { valeur: "{joursNonTenus} jours", legende: "annoncés mais jamais tenus en {legislature} législature (données au {donneesAu})" },
};
const CENSURE: Choix = {
    question: "Pourquoi les motions de censure sont-elles traitées à part ?",
    reponse: "Seuls les votes « pour » y sont enregistrés (article 49 de la Constitution). Ne pas la voter est un choix politique, pas une absence. La voter reste une preuve de présence.",
};
const GOUVERNEMENT: Choix = {
    question: "Que se passe-t-il quand un député devient ministre ?",
    reponse: "Il n'est plus attendu dès sa nomination, même si son mandat ne prend fin qu'un mois plus tard. S'il quitte le Gouvernement avant, il est de nouveau attendu dès le lendemain.",
};
const REUNIONS: Choix = {
    question: "Quelles réunions comptent ?",
    reponse: "Les réunions confirmées, déjà tenues et dotées d'une liste de présence. Une réunion saisie deux fois n'est comptée qu'une fois.",
};

const BORNE_BASSE = "Un député assis en séance qui ne vote pas et ne parle pas n'est pas vu.";
const CIRCONSCRIPTION = "Le travail en circonscription n'est pas mesuré.";

// ── Graphiques ───────────────────────────────────────────────────────────────

export const GRAPHIQUES_PRESENCE_DEPUTE: ExplicationGraphique[] = [
    {
        id: "presence-comparaison",
        theme: "presence",
        forme: "Barres",
        validation: VALIDATION,
        titre: TITRES_GRAPHIQUES["presence-comparaison"],
        regles: [REGLES_PRESENCE.jourAttendu, REGLES_PRESENCE.preuveDePresence, REGLES_PRESENCE.seancesSansVote, REGLES_PRESENCE.leTaux, REGLES_PRESENCE.ordresDeGrandeur],
        montre: "Ce député est-il plus ou moins présent que son groupe et que l'ensemble de l'Assemblée ?",
        elements: [
            { nom: "Présence", definition: "Jours présents parmi les jours attendus." },
            { nom: "En séance", definition: "La même chose, sur les seuls jours de séance avec scrutin." },
            { nom: "En commission", definition: "Réunions où il est présent, parmi celles de ses organes." },
            { nom: "Excusé", definition: "Réunions où il est noté excusé." },
            { nom: "Scrutins", definition: "Votes en personne parmi les scrutins où il pouvait voter." },
        ],
        etapes: [
            ...COMMUNES,
            {
                titre: "Diviser",
                texte: "Jours présents parmi les jours attendus : c'est le taux du député.",
                code: { fichier: CALCUL_SQL.deputePresence, passage: "taux" },
                figure: jours("taux"),
            },
            {
                titre: "Comparer",
                texte: "Pour un groupe ou l'Assemblée, on additionne les jours de tous avant de diviser.",
                code: { fichier: CALCUL_SQL.groupePresence, passage: "taux" },
                figure: jours("taux"),
            },
        ],
        choix: [
            {
                question: "Pourquoi pas la moyenne des taux individuels ?",
                reponse: "Un député arrivé depuis un mois pèserait autant qu'un député présent depuis le début. En additionnant les jours, chacun pèse selon le temps pendant lequel il était attendu.",
            },
            SEANCES_SANS_VOTE,
            SANS_DELEGATION,
            PAS_L_AGENDA,
            EN_JOURS,
            {
                question: "Dans quel groupe est compté un député qui en change ?",
                reponse: "Dans chacun, pour la période où il y siégeait : le groupe retenu est celui du jour.",
            },
            CENSURE,
            GOUVERNEMENT,
            REUNIONS,
        ],
        limites: [BORNE_BASSE, CIRCONSCRIPTION, "Une barre « excusé » haute n'est pas une absence injustifiée."],
        formules: [F_DEPUTE_TAUX, F_DEPUTE_SEANCE, F_DEPUTE_COMMISSION, F_DEPUTE_SCRUTINS, F_COMPARAISON],
    },
    {
        id: "presence-par-mois",
        theme: "presence",
        forme: "Courbes",
        validation: VALIDATION,
        titre: TITRES_GRAPHIQUES["presence-par-mois"],
        regles: [REGLES_PRESENCE.jourAttendu, REGLES_PRESENCE.preuveDePresence, REGLES_PRESENCE.seancesSansVote, REGLES_PRESENCE.leTaux],
        montre: "Chaque mois, à quelle part des jours attendus a-t-il été présent ?",
        elements: [{ nom: "Un point", definition: "Jours présents parmi les jours attendus du mois. 50 % : un jour attendu sur deux." }],
        etapes: [
            ...COMMUNES,
            {
                titre: "Diviser, mois par mois",
                texte: "Un mois sans jour attendu, comme en vacances, n'a pas de point.",
                code: { fichier: CALCUL_SQL.deputePresenceMensuelle, passage: "taux-par-mois" },
                figure: jours("taux"),
            },
        ],
        choix: [SEANCES_SANS_VOTE, SANS_DELEGATION, PAS_L_AGENDA, EN_JOURS, GOUVERNEMENT, REUNIONS],
        limites: [BORNE_BASSE, "Avec deux ou trois jours attendus, un seul jour fait varier beaucoup le mois.", CIRCONSCRIPTION],
        formules: [F_DEPUTE_TAUX_MOIS],
    },
    {
        id: "jours-de-presence-par-mois",
        theme: "presence",
        forme: "Barres",
        validation: VALIDATION,
        titre: TITRES_GRAPHIQUES["jours-de-presence-par-mois"],
        regles: [REGLES_PRESENCE.preuveDePresence],
        montre: "Combien de jours par mois les données gardent-elles une trace de sa présence ?",
        elements: [{ nom: "Une barre", definition: "Jours du mois avec au moins une trace, qu'il ait été attendu ou non." }],
        etapes: [
            PRESENTS,
            {
                titre: "Compter chaque jour une fois",
                texte: "Voter, parler et siéger en commission le même jour compte pour un seul jour.",
                code: { fichier: CALCUL_SQL.deputePresenceMensuelle, passage: "jours-de-presence" },
                figure: jours("presents"),
            },
        ],
        choix: [
            {
                question: "Pourquoi un volume en plus du taux ?",
                reponse: "Le taux ignore les jours où il n'était pas attendu. Le volume les garde : une prise de parole un jour de questions au Gouvernement compte.",
            },
            SANS_DELEGATION,
            EN_JOURS,
            REUNIONS,
        ],
        limites: [BORNE_BASSE, "Un mois court ou de vacances donne une petite barre.", CIRCONSCRIPTION],
        formules: [F_DEPUTE_JOURS_MOIS],
    },
    {
        id: "jours-de-presence-par-source",
        theme: "presence",
        forme: "Barres",
        validation: VALIDATION,
        titre: TITRES_GRAPHIQUES["jours-de-presence-par-source"],
        regles: [REGLES_PRESENCE.preuveDePresence],
        montre: "Qu'est-ce qui atteste sa présence : ses votes, ses prises de parole, ses réunions ?",
        elements: [
            { nom: "Tous jours de présence", definition: "Jours avec au moins une trace, comptés une fois." },
            { nom: "Avec un vote", definition: "Au moins un vote en personne, censures comprises." },
            { nom: "Avec une prise de parole", definition: "Parole, interruption ou présidence de séance." },
            { nom: "En commission", definition: "Présent à une réunion, membre de l'organe ou non." },
        ],
        etapes: [
            PRESENTS,
            {
                titre: "Ranger par source",
                texte: "Un même jour peut entrer dans plusieurs sources : leur somme dépasse le total.",
                code: { fichier: CALCUL_SQL.deputePresence, passage: "par-source" },
                figure: jours("sources"),
            },
        ],
        choix: [
            {
                question: "Pourquoi compter les réunions d'organes dont il n'est pas membre ?",
                reponse: "Sa présence est attestée : elle entre dans le volume, mais pas dans le taux de présence en commission.",
            },
            SANS_DELEGATION,
            REUNIONS,
        ],
        limites: ["Une barre basse ne dit pas que le travail manque, seulement qu'il laisse peu de traces de ce type.", BORNE_BASSE, CIRCONSCRIPTION],
        formules: [F_DEPUTE_SOURCES],
    },
    {
        id: "presence-par-annee-de-mandat",
        theme: "presence",
        forme: "Barres",
        validation: VALIDATION,
        titre: TITRES_GRAPHIQUES["presence-par-annee-de-mandat"],
        regles: [REGLES_PRESENCE.preuveDePresence],
        montre: "Son rythme de présence change-t-il d'une année de mandat à l'autre ?",
        elements: [{ nom: "Une barre", definition: "Nombre moyen de jours de présence par mois. « Année 1 » commence à sa prise de fonction." }],
        etapes: [
            PRESENTS,
            {
                titre: "Découper en années de mandat",
                texte: "Des années successives depuis sa première prise de fonction.",
                code: { fichier: CALCUL_SQL.deputePresenceAnnuelle, passage: "annees-de-mandat" },
                figure: jours("calendrier"),
            },
            {
                titre: "Faire la moyenne par mois actif",
                texte: "Un mois est actif s'il compte une séance ou un jour attendu.",
                code: { fichier: CALCUL_SQL.deputePresenceAnnuelle, passage: "moyenne-par-mois-actif" },
                figure: jours("presents"),
            },
        ],
        choix: [
            {
                question: "Pourquoi une moyenne par mois et non un total ?",
                reponse: "Une année entamée a moins de mois. Ramenée au mois, elle reste comparable à une année complète.",
            },
            {
                question: "Pourquoi ne pas diviser par 12 ?",
                reponse: "Les mois sans séance ni jour attendu, comme août, et les mois hors mandat sont exclus : un député arrivé en cours de route n'est pas pénalisé.",
            },
            {
                question: "Pourquoi des années de mandat plutôt que civiles ?",
                reponse: "Elles partent de la prise de fonction de chacun, y compris d'un remplaçant.",
            },
        ],
        limites: ["L'année en cours est provisoire.", BORNE_BASSE, CIRCONSCRIPTION],
        formules: [F_DEPUTE_ANNEE_MANDAT],
    },
    {
        id: "participation-par-mois",
        theme: "presence",
        forme: "Courbes",
        validation: VALIDATION,
        titre: TITRES_GRAPHIQUES["participation-par-mois"],
        regles: [REGLES_PRESENCE.troisParticipations, REGLES_VOTES.motionsDeCensure],
        montre: "À quelle part des scrutins publics a-t-il voté en personne, face à son groupe et à l'Assemblée ?",
        elements: [
            { nom: "Ce député", definition: "Ses votes en personne parmi les scrutins où il pouvait voter." },
            { nom: "Son groupe", definition: "La même part, sur tous ses membres." },
            { nom: "Assemblée", definition: "La même part, sur tous les députés." },
        ],
        etapes: [
            VOTES,
            SANS_MOC,
            {
                titre: "Retirer les votes impossibles",
                texte: "Membre du Gouvernement ou président de séance, il ne peut pas voter : ces scrutins sortent du total.",
                code: { fichier: CALCUL_SQL.votesJour, passage: "votes-impossibles" },
                figure: scrutins("possibles"),
            },
            {
                titre: "Diviser, mois par mois",
                texte: "Votes en personne parmi les scrutins restants.",
                code: { fichier: CALCUL_SQL.deputePresenceMensuelle, passage: "participation" },
                figure: scrutins("taux"),
            },
        ],
        choix: [
            {
                question: "Pourquoi ce taux est-il bien inférieur au taux de présence ?",
                reponse: "Être présent un jour ne signifie pas prendre part à chacun des scrutins de ce jour. En {legislature} législature, l'Assemblée est à {participation} de participation pour {presence} de présence (données au {donneesAu}).",
                cle: { valeur: "{participation}", legende: "de participation aux scrutins en {legislature} législature" },
            },
            SANS_DELEGATION,
            CENSURE,
        ],
        limites: ["Un mois avec très peu de scrutins peut faire un pic ou un creux.", "Ne pas voter ne veut pas dire être absent : il peut siéger en commission au même moment."],
        formules: [F_DEPUTE_SCRUTINS_MOIS],
    },
    {
        id: "votes-par-mois",
        theme: "presence",
        forme: "Barres",
        validation: VALIDATION,
        titre: TITRES_GRAPHIQUES["votes-par-mois"],
        regles: [REGLES_PRESENCE.troisParticipations, REGLES_VOTES.motionsDeCensure],
        montre: "Combien de fois a-t-il voté chaque mois, lui-même ou par délégation ?",
        elements: [
            { nom: "En personne", definition: "Pour, contre ou abstention, émis par le député." },
            { nom: "Par délégation", definition: "Émis en son nom par un collègue." },
        ],
        etapes: [
            { ...VOTES, figure: scrutins("delegations") },
            { ...SANS_MOC, code: { fichier: CALCUL_SQL.votesJour, passage: "votes-hors-censure" } },
            {
                titre: "Additionner par mois",
                texte: "Les deux compteurs sont additionnés sur le mois civil.",
                code: { fichier: CALCUL_SQL.deputePresenceMensuelle, passage: "votes-par-mois" },
                figure: scrutins("delegations"),
            },
        ],
        choix: [
            {
                question: "Pourquoi montrer les délégations ici ?",
                reponse: "Elles indiquent que sa position a été exprimée, non qu'il était présent. Deux couleurs les distinguent.",
            },
            CENSURE,
        ],
        limites: ["Un nombre de votes n'est pas un taux : une journée de budget peut en compter des centaines."],
        formules: [],
    },
];

