import { REGLES_PRESENCE } from "@/app/(ui)/components/methodologie/regles/presence";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { F_DEPUTE_ANNEE_MANDAT } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence.formules";
import {
    jours,
    VALIDATION,
    PRESENTS,
    BORNE_BASSE,
    CIRCONSCRIPTION,
} from "@/app/(ui)/components/methodologie/explications/presence/communs";

export const PRESENCE_PAR_ANNEE_DE_MANDAT: ExplicationGraphique = {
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
};
