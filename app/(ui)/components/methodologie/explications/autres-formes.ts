import { REGLES_PRESENCE } from "@/app/(ui)/components/methodologie/regles/presence";
import { REGLES_REMUNERATION } from "@/app/(ui)/components/methodologie/regles/remuneration";
import { REGLES_VOTES } from "@/app/(ui)/components/methodologie/regles/votes";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import { barres, cases, etape } from "@/app/(ui)/components/methodologie/explications/outils";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";

/**
 * Une explication par forme de graphique, hors barres et courbes de présence.
 * Les règles et leurs raisons viennent des fichiers cités à chaque étape : toute
 * évolution là-bas doit se refléter ici.
 */

const VALIDE_8_DECEMBRE = "Validé le 8 décembre 2026 par des tests automatiques et des contrôles sur la base";

const FIDELITE: ExplicationGraphique = {
    id: "fidelite-au-groupe",
    theme: "votes",
    forme: "Chiffre clé",
    titre: TITRES_GRAPHIQUES["fidelite-au-groupe"],
    regles: [REGLES_VOTES.voteExprime, REGLES_VOTES.positionPubliee],
    montre: "Ce député vote-t-il comme la majorité de son groupe ?",
    elements: [
        { nom: "Le pourcentage", definition: "Ses votes identiques à la position majoritaire de son groupe, parmi ses votes exprimés." },
    ],
    etapes: [
        etape("Retrouver la position de son groupe", "Pour chaque scrutin où il a un vote enregistré, on lit la position majoritaire de son groupe ce jour-là.",
            CALCUL_SQL.deputeVotes, "position-du-groupe", cases("30 votes enregistrés.", [30, "neutre", "vote enregistré"])),
        etape("Écarter ce qui ne se compare pas", "Un « non-votant » n'a rien exprimé, et un groupe sans position connue ne donne pas de repère.",
            CALCUL_SQL.deputeVotes, "fidelite", cases("27 votes comparables, 3 écartés.", [27, "neutre", "comparables"], [3, "efface", "écartés"])),
        etape("Diviser", "Votes identiques à son groupe, divisés par les votes comparables.",
            CALCUL_SQL.deputeVotes, "fidelite", cases("24 votes comme son groupe sur 27 : 89 %.", [24, "fort", "comme son groupe"], [3, "manque", "différents"], [3, "efface", "écartés"])),
    ],
    choix: [
        { question: "Pourquoi les absences ne font-elles pas baisser la fidélité ?", reponse: "La fidélité mesure le sens du vote, pas la présence. Ne pas voter n'est ni suivre son groupe ni s'en écarter." },
    ],
    limites: [
        "La position du groupe est celle publiée par l'Assemblée. Elle contredit parfois le décompte des voix : {positionsContredites} des cas en {legislature} législature.",
        "Les votes par délégation et les motions de censure sont comptés.",
        "Un taux élevé peut reposer sur très peu de votes si le député vote rarement.",
        "Voter comme son groupe ne dit rien des convictions, ni des débats internes.",
    ],
    formules: [],
    validation: VALIDE_8_DECEMBRE,
};

const REPARTITION: ExplicationGraphique = {
    id: "repartition-des-votes",
    theme: "votes",
    forme: "Anneau",
    titre: TITRES_GRAPHIQUES["repartition-des-votes"],
    regles: [REGLES_VOTES.voteExprime, REGLES_VOTES.motionsDeCensure],
    montre: "Quand ce député apparaît dans un scrutin, quelle position prend-il ?",
    elements: [
        { nom: "Pour, Contre, Abstention", definition: "Ses votes exprimés, en personne ou par délégation." },
        { nom: "Non-votant", definition: "Inscrit au scrutin sans pouvoir ou vouloir exprimer une position." },
    ],
    etapes: [
        etape("Rassembler ses votes", "Tous ses votes enregistrés, regroupés par député et par législature.",
            CALCUL_SQL.deputeVotes, "regroupement", cases("30 votes enregistrés.", [30, "neutre", "vote enregistré"])),
        etape("Compter chaque position", "Chaque vote tombe dans une seule des quatre catégories. L'anneau montre la part de chacune.",
            CALCUL_SQL.deputeVotes, "votes-par-position", cases("18 pour, 8 contre, 3 abstentions, 1 non-votant.", [18, "fort", "pour"], [8, "second", "contre"], [3, "troisieme", "abstentions"], [1, "neutre", "non-votant"])),
    ],
    choix: [
        { question: "Pourquoi les motions de censure sont-elles comptées ici ?", reponse: "L'anneau répartit les votes enregistrés. Elles sont retirées du taux de participation, où leur absence de vote « contre » fausserait le résultat." },
    ],
    limites: [
        "Les absences ne figurent pas : l'Assemblée ne liste que les votants et les non-votants déclarés.",
        "Un vote par délégation est compté comme les autres.",
    ],
    formules: [],
    validation: VALIDE_8_DECEMBRE,
};

const CALENDRIER: ExplicationGraphique = {
    id: "calendrier-activite",
    theme: "presence",
    forme: "Calendrier",
    titre: TITRES_GRAPHIQUES["calendrier-activite"],
    regles: [REGLES_VOTES.activiteDuJour],
    montre: "Quels jours ce député a-t-il voté, déposé ou co-signé des amendements ?",
    elements: [
        { nom: "Une case", definition: "Un jour." },
        { nom: "La couleur", definition: "Le nombre d'actions enregistrées ce jour-là, en quatre niveaux." },
    ],
    etapes: [
        etape("Compter ses votes du jour", "Un « non-votant » n'est pas compté comme une activité.",
            CALCUL_SQL.calendrier, "votes-du-depute", cases("Les jours où il a voté.", [6, "fort", "avec un vote"], [1, "vide", "sans rien"], [8, "fort", "avec un vote"], [15, "vide", "sans rien"])),
        etape("Ajouter les amendements déposés", "Ceux dont il est l'auteur, à leur date de dépôt.",
            CALCUL_SQL.calendrier, "amendements-deposes", cases("Des jours s'ajoutent, sans vote ce jour-là.", [6, "fort", "avec un vote"], [1, "second", "amendements déposés"], [8, "fort", "avec un vote"], [4, "second", "amendements déposés"], [11, "vide", "sans rien"])),
        etape("Ajouter les amendements co-signés", "Ceux qu'il a signés avec l'auteur, à la même date de dépôt.",
            CALCUL_SQL.calendrier, "amendements-cosignes", cases("Encore quelques jours.", [6, "fort", "avec un vote"], [1, "second", "amendements déposés"], [8, "fort", "avec un vote"], [4, "second", "amendements déposés"], [3, "troisieme", "co-signés seulement"], [8, "vide", "sans rien"])),
        etape("Choisir la couleur", "Le total du jour est rangé dans un niveau : plus il est élevé, plus la case est foncée.",
            CALCUL_SQL.niveauxCalendrier, "niveaux", barres("Le nombre d'actions à partir duquel chaque niveau commence.",
                [["Niveau 1", 1, "fort", "1 à 3"], ["Niveau 2", 4, "fort", "4 à 8"], ["Niveau 3", 9, "fort", "9 à 20"], ["Niveau 4", 21, "fort", "21 et plus"]])),
    ],
    choix: [
        { question: "Pourquoi des niveaux plutôt qu'une couleur proportionnelle ?", reponse: "Un jour à plusieurs centaines d'amendements rendrait tous les autres jours presque invisibles." },
    ],
    limites: [
        "Les prises de parole et les réunions de commission n'y sont pas : une case vide n'est pas une absence.",
        "Un vote par délégation colore la case alors que le député n'était pas là.",
        "La date d'un amendement est celle de son dépôt, pas celle du travail qu'il a demandé.",
    ],
    formules: [],
};

const PROXIMITE: ExplicationGraphique = {
    id: "proximite-entre-groupes",
    theme: "groupes",
    forme: "Radar",
    titre: TITRES_GRAPHIQUES["proximite-entre-groupes"],
    regles: [REGLES_VOTES.voteExprime, REGLES_VOTES.positionRecalculee, REGLES_VOTES.motionsDeCensure],
    montre: "À quelle fréquence deux groupes prennent-ils la même position ?",
    elements: [
        { nom: "Un axe", definition: "Un groupe, rangé de la gauche à la droite de l'hémicycle." },
        { nom: "Une forme colorée", definition: "Le groupe choisi, comparé à chacun des autres." },
        { nom: "La distance au centre", definition: "La part des scrutins où les deux positions sont identiques." },
    ],
    etapes: [
        etape("Trouver la position de chaque groupe", "La position la plus fréquente parmi ses votes exprimés. En cas d'égalité, le groupe sort de la comparaison sur ce scrutin.",
            CALCUL_SQL.proximiteGroupes, "positions-des-groupes", barres("Sur ce scrutin, la position du groupe est « pour ».", [["Pour", 12, "fort"], ["Contre", 5, "second"], ["Abstention", 1, "troisieme"]])),
        etape("Comparer les groupes deux à deux", "Sur chaque scrutin où les deux ont une position, est-ce la même ?",
            CALCUL_SQL.proximiteGroupes, "paires", cases("20 scrutins comparés : 15 positions identiques, 5 différentes.", [15, "fort", "même position"], [5, "manque", "positions différentes"])),
        etape("Calculer la proximité", "Scrutins identiques divisés par scrutins comparés. Sur son propre axe, un groupe est à 100 %.",
            CALCUL_SQL.proximiteGroupes, "taux-de-proximite", barres("La proximité du groupe A avec les autres.", [["Groupe A", 100, "efface", "100 %"], ["Groupe B", 75, "fort", "75 %"], ["Groupe C", 40, "fort", "40 %"]])),
    ],
    choix: [
        { question: "Pourquoi recalculer la position au lieu de lire celle publiée ?", reponse: "La position publiée vaut « pour » quand aucun membre n'a voté, et contredit parfois le décompte. Exemple : au scrutin 10307, « pour » avec 2 voix pour et 13 contre.", cle: { valeur: "{positionsContredites}", legende: "des positions publiées contredisent le décompte en {legislature} législature" } },
        { question: "Pourquoi écarter les motions de censure et le Congrès ?", reponse: "Une motion de censure ne recense que les « pour » : les groupes y paraîtraient tous d'accord. Au Congrès, les groupes du Sénat votent aussi." },
    ],
    limites: [
        "Voter de la même façon ne signifie pas être allié : les raisons peuvent être opposées.",
        "Un seul vote exprimé suffit à donner la position d'un groupe.",
        "Deux groupes sans aucun scrutin comparable apparaissent à 0.",
    ],
    formules: [],
    validation: VALIDE_8_DECEMBRE,
};

const COHESION: ExplicationGraphique = {
    id: "cohesion-par-mois",
    theme: "groupes",
    forme: "Courbes",
    titre: TITRES_GRAPHIQUES["cohesion-par-mois"],
    regles: [REGLES_VOTES.voteExprime, REGLES_VOTES.scrutinsDeCohesion],
    montre: "Les membres d'un groupe votent-ils ensemble, et cela change-t-il dans le temps ?",
    elements: [
        { nom: "Une courbe", definition: "Un groupe ; un bouton la masque ou la remet." },
        { nom: "Un point", definition: "Sur un mois, la part moyenne des votants qui suivent la position majoritaire de leur groupe." },
    ],
    etapes: [
        etape("Choisir les scrutins", "Les scrutins publics de l'Assemblée où au moins 5 membres du groupe ont voté.",
            CALCUL_SQL.cohesionMensuelle, "scrutins-retenus", cases("8 scrutins dans le mois, 2 avec moins de 5 votants.", [6, "fort", "retenus"], [2, "efface", "moins de 5 votants"])),
        etape("Mesurer chaque scrutin", "Les voix de la position la plus fréquente, divisées par tous les votants du groupe.",
            CALCUL_SQL.cohesionMensuelle, "part-alignee", barres("40 voix sur 50 dans la position majoritaire : 80 %.", [["Pour", 40, "fort"], ["Contre", 6, "second"], ["Abstention", 4, "troisieme"]])),
        etape("Faire la moyenne du mois", "Chaque scrutin compte autant, qu'il ait réuni 5 ou 50 membres.",
            CALCUL_SQL.cohesionMensuelle, "moyenne-mensuelle", barres("Trois scrutins à 80, 100 et 60 % : le mois vaut 80 %.", [["Scrutin 1", 80, "neutre", "80 %"], ["Scrutin 2", 100, "neutre", "100 %"], ["Scrutin 3", 60, "neutre", "60 %"], ["Le mois", 80, "fort", "80 %"]])),
    ],
    choix: [
        { question: "Pourquoi au moins 5 votants ?", reponse: "Avec très peu de votants, le chiffre n'est pas significatif : un votant seul est toujours aligné à 100 %." },
        { question: "Pourquoi garder les mois où il y a peu de scrutins ?", reponse: "Un scrutin serré isolé est un événement réel, non une anomalie à écarter." },
    ],
    limites: [
        "Avec trois positions possibles, le chiffre ne peut pas descendre sous 33 %.",
        "Les absents ne comptent pas : un groupe peu présent peut paraître très uni.",
    ],
    formules: [],
    validation: "Validé le 11 décembre 2026 par des tests automatiques et des contrôles sur la base",
};

const DEUX_TIERS = { valeur: 66.7, nom: "le seuil des 2/3" };

const SEUIL: ExplicationGraphique = {
    id: "participation-autour-du-seuil",
    theme: "remuneration",
    forme: "Nuage de points",
    titre: TITRES_GRAPHIQUES["participation-autour-du-seuil"],
    regles: [REGLES_REMUNERATION.retenue, REGLES_PRESENCE.troisParticipations],
    montre: "Combien de députés passent au-dessus, ou en dessous, du seuil qui déclenche une retenue ?",
    elements: [
        { nom: "Un point", definition: "Un député sur une session terminée." },
        { nom: "De gauche à droite", definition: "Sa participation aux votes solennels." },
        { nom: "La couleur", definition: "Rouge sous le seuil ; orange de 0 à 2 votes de marge ; vert à partir de 3." },
    ],
    etapes: [
        etape("Lister les votes solennels", "Les scrutins publics solennels tenus pendant son mandat, rangés par session, du 1er octobre au 30 septembre.",
            CALCUL_SQL.solennelsSessions, "scrutins-solennels", cases("12 votes solennels dans la session.", [12, "neutre", "votes solennels"])),
        etape("Compter sa participation", "Pour, contre ou abstention, délégations comprises. Les scrutins où il ne pouvait pas voter sont retirés.",
            CALCUL_SQL.solennelsSessions, "votes-par-depute", cases("7 votes sur 11 possibles, 1 retiré.", [7, "fort", "votés"], [4, "manque", "non votés"], [1, "efface", "impossible"])),
        etape("Placer le point", "Sous les 2/3, une retenue d'un tiers de l'indemnité de fonction ; sous la moitié, de deux tiers.",
            CALCUL_SQL.solennelsSessions, "retenue", barres("64 % : sous le seuil.", [["Ce député", 63.6, "second", "64 %"]], DEUX_TIERS)),
    ],
    choix: [
        { question: "Pourquoi une délégation compte-t-elle ici, et pas dans la présence ?", reponse: "La question est celle de la retenue, et la délégation est une excuse légale." },
        { question: "Pourquoi des sessions d'au moins 10 votes ?", reponse: "En dessous, un seul vote pèse plus de 10 points.", cle: { valeur: "10", legende: "votes solennels au minimum par député et par session" } },
    ],
    limites: [
        "Les autres excuses légales (maladie, mission) ne sont pas publiées : la retenue est une estimation maximale.",
        "Chaque session extraordinaire est juridiquement distincte ; faute de dates publiées, elle est rattachée à la session ordinaire qui la précède.",
    ],
    formules: [],
    validation: "Validé le 8 décembre 2026 par des tests automatiques, des contrôles sur la base et le barème de l'Assemblée",
};

const HEMICYCLE: ExplicationGraphique = {
    id: "hemicycle-d-un-scrutin",
    theme: "votes",
    forme: "Hémicycle",
    titre: TITRES_GRAPHIQUES["hemicycle-d-un-scrutin"],
    regles: [REGLES_VOTES.siegeAuScrutin, REGLES_VOTES.voteExprime],
    montre: "Qui a voté quoi à ce scrutin, et qui n'a pas voté ?",
    elements: [
        { nom: "Un point", definition: "Un siège, avec le député en mandat ce jour-là." },
        { nom: "La couleur", definition: "Sa position au scrutin, ou « absent »." },
        { nom: "La position dans la salle", definition: "Celle du numéro de siège, de la gauche vers la droite." },
    ],
    etapes: [
        etape("Prendre les députés en mandat ce jour-là", "Tous ceux qui avaient un mandat et un siège à la date du scrutin, votants ou non.",
            CALCUL_SQL.siegesScrutin, "deputes-en-mandat", cases("40 députés en mandat.", [40, "neutre", "députés en mandat"])),
        etape("Garder un député par siège", "Au jour d'un remplacement, deux mandats se chevauchent : on garde celui qui a voté.",
            CALCUL_SQL.hemicycle, "un-siege-par-numero", cases("39 sièges : un doublon écarté.", [39, "neutre", "un par siège"], [1, "efface", "doublon écarté"])),
        etape("Lire la position de chacun", "Sans vote enregistré, le député est affiché « absent ».",
            CALCUL_SQL.hemicycle, "position-affichee", cases("18 pour, 12 contre, 3 abstentions, 6 absents.", [18, "fort", "pour"], [12, "second", "contre"], [3, "troisieme", "abstention"], [6, "manque", "absents"], [1, "efface", "doublon écarté"])),
        etape("Placer les sièges", "Dans la numérotation de l'Assemblée, les numéros élevés sont à gauche.",
            CALCUL_SQL.hemicycle, "ordre-dans-la-salle", barres("Du numéro le plus élevé au plus petit.", [["À gauche", 577, "neutre", "n° élevés"], ["À droite", 60, "neutre", "petits n°"]])),
    ],
    choix: [
        { question: "Pourquoi montrer aussi ceux qui n'ont pas voté ?", reponse: "Afficher les seuls votants laisserait croire que tous les députés se sont prononcés." },
    ],
    limites: [
        "« Absent » veut dire sans vote enregistré, pas forcément hors de l'hémicycle.",
        "Un vote par délégation est affiché comme un vote en personne.",
        "Le siège est celui du mandat tel que publié par l'Assemblée.",
    ],
    formules: [],
};

export const GRAPHIQUES_AUTRES_FORMES = [FIDELITE, REPARTITION, PROXIMITE, SEUIL, CALENDRIER, COHESION, HEMICYCLE];
