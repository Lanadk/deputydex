import type { MethodologieTheme } from "@/app/(ui)/(views)/methodologie/methodologie.types";
import {
    F_REMUNERATION_BRUT,
    F_REMUNERATION_RETENUE,
    F_REMUNERATION_RETENUE_SIMULEE,
} from "@/app/(ui)/_shared/statistics/remuneration/remuneration-formules";

export const REMUNERATION_THEME: MethodologieTheme = {
    id: "remuneration",
    title: "Rémunération",
    enBref: "Une estimation brute à partir du barème officiel. Ce n'est pas un bulletin de paie : l'Assemblée ne publie pas les sommes réellement versées à chacun.",
    phrases: [
        {
            aEviter: "Ce député a perdu 500 € par mois à cause de ses absences.",
            juste: "D'après sa participation aux votes solennels, la retenue maximale prévue par le Règlement serait d'environ 500 € par mois.",
        },
        {
            aEviter: "Ce député touche tant d'euros net.",
            juste: "Son indemnité brute estimée est de tant d'euros par mois, hors frais de mandat.",
        },
        {
            aEviter: "La retenue s'applique à tous les votes manqués.",
            juste: "En vigueur, la retenue ne porte que sur les votes solennels. L'extension à tous les scrutins est une simulation.",
        },
    ],
    fiches: [
        {
            id: "estimation",
            title: "Comment la rémunération est-elle estimée ?",
            resume: "Indemnité parlementaire du barème officiel, plus les indemnités de certaines fonctions, moins la retenue pour absence.",
            limites: ["Les frais de mandat et les retenues en commission ne sont pas pris en compte."],
            formules: [F_REMUNERATION_BRUT],
            technique: ["remuneration/aggregations/mv_deputes_remuneration_jour.sql", "institutions/referentials/ref_indemnites_parlementaires.sql"],
        },
        {
            id: "retenue",
            title: "Quand y a-t-il une retenue sur l'indemnité ?",
            resume: "Sous les deux tiers des votes solennels d'une session : un tiers de l'indemnité de fonction. Sous la moitié : deux tiers.",
            regles: [
                "« Moins de » est strict : exactement les deux tiers ne déclenchent rien.",
                "Une délégation de vote compte comme une participation.",
                "Les votes où le député ne pouvait pas voter (Gouvernement, présidence) sont retirés du compte.",
                "La retenue n'est appliquée qu'une fois la session terminée.",
            ],
            limites: [
                "C'est un maximum théorique : maladie, mission et autres excuses légales ne figurent pas dans les données ouvertes.",
                "Une session va ici du 1er octobre au 30 septembre ; les bornes des sessions extraordinaires ne sont pas publiées.",
            ],
            formules: [F_REMUNERATION_RETENUE],
            technique: ["remuneration/aggregations/mv_deputes_scrutins_solennels_sessions.sql"],
            sources: [{ label: "Règlement de l'Assemblée nationale, article 159" }],
        },
        {
            id: "simulation",
            title: "Qu'est-ce que la simulation « sur tous les scrutins » ?",
            resume: "La même retenue, calculée comme si elle portait sur tous les votes publics. Ce n'est pas la règle en vigueur.",
            formules: [F_REMUNERATION_RETENUE_SIMULEE],
            technique: ["remuneration/aggregations/agg_deputes_remuneration_simulation.sql"],
        },
    ],
};
