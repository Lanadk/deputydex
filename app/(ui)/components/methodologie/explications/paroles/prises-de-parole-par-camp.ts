import { REGLES_PAROLES } from "@/app/(ui)/components/methodologie/regles/paroles";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { barres, cases, etape } from "@/app/(ui)/components/methodologie/explications/outils";

export const PRISES_DE_PAROLE_PAR_CAMP: ExplicationGraphique = {
    id: "prises-de-parole-par-camp",
    theme: "travail",
    forme: "Barres",
    titre: TITRES_GRAPHIQUES["prises-de-parole-par-camp"],
    regles: [REGLES_PAROLES.parolesRetenues, REGLES_PAROLES.camp],
    montre: "Qui prend le plus souvent la parole en séance : quel groupe, ou le Gouvernement ?",
    elements: [
        { nom: "Une barre", definition: "Les prises de parole d'un camp : un groupe politique, le Gouvernement ou les autres orateurs." },
    ],
    etapes: [
        etape("Garder les paroles", "Les interruptions et la présidence de séance sont écartées.",
            CALCUL_SQL.debats, "paragraphes-retenus", cases("20 paragraphes d'un débat.", [14, "strong", "paroles"], [4, "struck", "interruptions"], [2, "struck", "présidence"])),
        etape("Réunir en prises de parole", "Les paragraphes qui se suivent d'un même orateur n'en font qu'une.",
            CALCUL_SQL.debatsOrateurs, "prises-de-parole", cases("14 paragraphes, 5 prises de parole.", [5, "strong", "prises de parole"])),
        etape("Prendre le groupe du jour", "Le groupe du député à la date de la séance.",
            CALCUL_SQL.debatsOrateurs, "groupe-a-la-date", cases("Un député change de groupe en mars.", [3, "strong", "avant : groupe A"], [2, "neutral", "après : groupe B"])),
        etape("Compter par camp", "Le Gouvernement forme un camp à part, les députés devenus ministres compris.",
            CALCUL_SQL.debatsCamps, "totaux-par-camp", barres("Exemple de trois camps.", [["Gouvernement", 12, "strong"], ["Groupe A", 9, "neutral"], ["Groupe B", 6, "neutral"]])),
    ],
    choix: [
        { question: "Pourquoi ne pas compter les paragraphes ?", reponse: "Le découpage en paragraphes dépend de la mise en page du compte rendu. Une prise de parole dit combien de fois on a pris le micro." },
    ],
    limites: [
        "Une prise de parole de deux mots compte autant qu'un long discours.",
        "Les rapporteurs et les ministres parlent beaucoup par fonction : ils répondent à chaque amendement.",
        "Les barres ne sont pas rapportées à la taille des groupes.",
    ],
    formules: [],
};
