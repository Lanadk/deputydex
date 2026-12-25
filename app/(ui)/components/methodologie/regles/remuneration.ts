import type { MethodologieFiche } from "@/app/(ui)/components/methodologie/methodologie.types";
import {
    F_REMUNERATION_BRUT,
    F_REMUNERATION_RETENUE,
    F_REMUNERATION_RETENUE_SIMULEE,
} from "@/app/(ui)/_shared/statistics/remuneration/remuneration-formules";

export const REGLES_REMUNERATION = {
    estimation: {
        id: "estimation",
        title: "Comment la rémunération est-elle estimée ?",
        resume: "Indemnité parlementaire du barème officiel, plus les indemnités de certaines fonctions, moins la retenue pour absence.",
        limites: [
            "Les frais de mandat et les retenues en commission ne sont pas pris en compte.",
            "Les indemnités de fonction particulières (Bureau, présidences…) sont appliquées à leur montant actuel sur toute la période.",
        ],
        formules: [F_REMUNERATION_BRUT],
        technique: ["remuneration/aggregations/mv_deputes_remuneration_jour.sql", "institutions/referentials/ref_indemnites_parlementaires.sql"],
    },
    retenue: {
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
    simulation: {
        id: "simulation",
        title: "Qu'est-ce que la simulation « sur tous les scrutins » ?",
        resume: "La même retenue, calculée comme si elle portait sur tous les votes publics. Ce n'est pas la règle en vigueur.",
        formules: [F_REMUNERATION_RETENUE_SIMULEE],
        technique: ["remuneration/aggregations/agg_deputes_remuneration_simulation.sql"],
    },
} satisfies Record<string, MethodologieFiche>;
