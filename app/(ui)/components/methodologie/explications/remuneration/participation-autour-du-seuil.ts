import { REGLES_PRESENCE } from "@/app/(ui)/components/methodologie/regles/presence";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { REGLES_REMUNERATION } from "@/app/(ui)/components/methodologie/regles/remuneration";
import { barres, cases, etape } from "@/app/(ui)/components/methodologie/explications/outils";

const DEUX_TIERS = { valeur: 66.7, nom: "le seuil des 2/3" };

export const PARTICIPATION_AUTOUR_DU_SEUIL: ExplicationGraphique = {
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
            CALCUL_SQL.solennelsSessions, "scrutins-solennels", cases("12 votes solennels dans la session.", [12, "neutral", "votes solennels"])),
        etape("Compter sa participation", "Pour, contre ou abstention, délégations comprises. Les scrutins où il ne pouvait pas voter sont retirés.",
            CALCUL_SQL.solennelsSessions, "votes-par-depute", cases("7 votes sur 11 possibles, 1 retiré.", [7, "strong", "votés"], [4, "missing", "non votés"], [1, "struck", "impossible"])),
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
