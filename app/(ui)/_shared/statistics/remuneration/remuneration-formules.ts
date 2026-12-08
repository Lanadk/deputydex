import { FormulaLibProps } from "@/app/(ui)/component-library/molecules/formula/formula-lib";

/**
 * Formules de la rémunération estimée des députés (vues agg_*_remuneration* de
 * deputydex-data), partagées par la fiche député et les Chiffres clés.
 */
export const F_REMUNERATION_BRUT: FormulaLibProps = {
    label: "brut mensuel",
    result: "B_{d,m}",
    numerator: "Σ_{j ∈ J_{d,m}} (I_{j} + S_{d,j} − R_{d,j}) ÷ n_{m}",
    legend: [
        { symbol: "d, m", description: "ce député, ce mois" },
        { symbol: "J_{d,m}", description: "ses jours de mandat dans le mois (prise de fonction → fin de mandat)" },
        { symbol: "I_{j}", description: "indemnité parlementaire mensuelle en vigueur le jour j : base + résidence (3 %) + fonction (25 %)" },
        { symbol: "S_{d,j}", description: "indemnités spéciales des fonctions tenues ce jour-là (Président, questeur, vice-président, secrétaire du Bureau, président de commission, rapporteur général, président de l'OPECST)" },
        { symbol: "R_{d,j}", description: "retenue mensuelle pour participation insuffisante aux votes solennels (voir ci-dessous)" },
        { symbol: "n_{m}", description: "nombre de jours du mois : un mois complet redonne le montant mensuel, un mois partiel est proratisé" },
    ],
    note:
        "Barème : AN, fiche de synthèse n° 7 (7 637,39 € bruts depuis le 1er janvier 2024) et revalorisations antérieures. " +
        "Moyenne mensuelle = cumul ÷ mois de mandat ; montant annuel = mensuel × 12.",
};

export const F_REMUNERATION_RETENUE: FormulaLibProps = {
    label: "retenue pour absence aux votes solennels (art. 159)",
    result: "R_{d,s}",
    numerator: "F × (2/3 si π_{d,s} < 1/2 ; 1/3 si π_{d,s} < 2/3 ; 0 sinon)",
    legend: [
        { symbol: "F", description: "indemnité de fonction mensuelle (1 527,48 € depuis 2024)" },
        { symbol: "s", description: "session, du 1er octobre au 30 septembre" },
        { symbol: "π_{d,s}", description: "part des scrutins publics solennels de la session, tenus pendant son mandat, auxquels il a pris part (pour, contre ou abstention, délégation comprise)" },
    ],
    note:
        "Retenue appliquée à chaque mois de la session, une fois la session terminée. Les scrutins où il ne pouvait pas voter (membre du Gouvernement, " +
        "présidence de l'Assemblée ou de la séance) sont retirés du compte ; les motions de censure, où seuls les « pour » " +
        "sont enregistrés, sont exclues. Les autres excuses légales ne figurent pas dans les données ouvertes.",
};

export const F_REMUNERATION_RETENUE_SIMULEE: FormulaLibProps = {
    label: "retenue simulée sur tous les scrutins (art. 159 étendu)",
    result: "R'_{d,s}",
    numerator: "F × (2/3 si π'_{d,s} < 1/2 ; 1/3 si π'_{d,s} < 2/3 ; 0 sinon)",
    legend: [
        { symbol: "F", description: "indemnité de fonction mensuelle, comme pour la retenue réelle" },
        { symbol: "π'_{d,s}", description: "part de TOUS les scrutins publics de la session (ordinaires et solennels), tenus pendant son mandat, auxquels il a pris part" },
    ],
    note:
        "Simulation : ce n'est pas la règle en vigueur. Mêmes paliers, même session, mêmes exclusions (motions de censure, " +
        "scrutins où il ne pouvait pas voter) ; Congrès exclu.",
};
