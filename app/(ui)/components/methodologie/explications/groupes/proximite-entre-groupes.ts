import { REGLES_VOTES } from "@/app/(ui)/components/methodologie/regles/votes";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import {
    barres,
    cases,
    etape,
    VALIDE_8_DECEMBRE,
} from "@/app/(ui)/components/methodologie/explications/outils";

export const PROXIMITE_ENTRE_GROUPES: ExplicationGraphique = {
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
            CALCUL_SQL.proximiteGroupes, "positions-des-groupes", barres("Sur ce scrutin, la position du groupe est « pour ».", [["Pour", 12, "strong"], ["Contre", 5, "second"], ["Abstention", 1, "third"]])),
        etape("Comparer les groupes deux à deux", "Sur chaque scrutin où les deux ont une position, est-ce la même ?",
            CALCUL_SQL.proximiteGroupes, "paires", cases("20 scrutins comparés : 15 positions identiques, 5 différentes.", [15, "strong", "même position"], [5, "missing", "positions différentes"])),
        etape("Calculer la proximité", "Scrutins identiques divisés par scrutins comparés. Sur son propre axe, un groupe est à 100 %.",
            CALCUL_SQL.proximiteGroupes, "taux-de-proximite", barres("La proximité du groupe A avec les autres.", [["Groupe A", 100, "struck", "100 %"], ["Groupe B", 75, "strong", "75 %"], ["Groupe C", 40, "strong", "40 %"]])),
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
