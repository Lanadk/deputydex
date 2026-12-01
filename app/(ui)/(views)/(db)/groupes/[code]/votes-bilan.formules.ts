import { FormulaLibProps } from "@/app/(ui)/component-library/molecules/formula/formula-lib";

/**
 * Formules du bilan des votes de la fiche groupe (agg_groupes_stats_votes_bilan
 * de deputydex-data) : des nombres, pas des taux.
 */
export const F_GROUPE_VOTES_POSITION: FormulaLibProps = {
    label: "votes pour, contre, abstention, non-votant",
    result: "n_{g,p}",
    numerator: "Σ_{s ∈ S_{g}} |{d : v_{d,s} = p ∧ g_{d,s} = g}|",
    legend: [
        { symbol: "g", description: "ce groupe" },
        { symbol: "p", description: "la position : pour, contre, abstention ou non-votant" },
        { symbol: "S_{g}", description: "scrutins de la législature tenus pendant que le groupe existait" },
        { symbol: "v_{d,s}", description: "vote publié du député d au scrutin s, délégations comprises" },
        { symbol: "g_{d,s}", description: "groupe de d au moment du vote, tel que publié par l'Assemblée" },
    ],
    note: "Non-votant : uniquement quand le député ne pouvait pas voter (membre du Gouvernement, présidence de l'Assemblée ou de la séance) — ce n'est pas une absence.",
};

export const F_GROUPE_VOTES_ABSENTS: FormulaLibProps = {
    label: "absents",
    result: "a_{g}",
    numerator: "Σ_{s ∈ S_{g}} |{d ∈ M_{g,s} : aucun v_{d,s}}|",
    legend: [
        { symbol: "M_{g,s}", description: "membres du groupe à la date du scrutin s" },
        { symbol: "v_{d,s}", description: "vote publié du député d au scrutin s" },
    ],
    note:
        "L'open data ne liste pas les absents : ils sont reconstitués depuis l'appartenance au groupe. Une journée peut " +
        "compter des centaines de scrutins (amendements) où seule une partie des député·es vote : les absents dominent le total.",
};

export const F_GROUPE_SCRUTINS_PARTICIPES: FormulaLibProps = {
    label: "scrutins participés",
    result: "σ_{g}",
    numerator: "|{s ∈ S_{g} : ∃ d, v_{d,s} ∈ {pour, contre, abstention} ∧ g_{d,s} = g}|",
    legend: [
        { symbol: "S_{g}", description: "scrutins de la législature tenus pendant que le groupe existait (affichés après « sur »)" },
    ],
    note: "Un scrutin compte dès qu'au moins un membre du groupe y a voté pour, contre ou abstention.",
};
