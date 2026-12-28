/** Méthodologie commune des stats de rémunération estimée (vues `agg_*_remuneration` de deputydex-data). */
export const REMUNERATION_METHODOLOGIE =
    "Estimation brute : barème officiel de l'indemnité parlementaire (base, résidence, fonction ; 7 637,39 € par mois " +
    "depuis 2024), indemnités spéciales des fonctions (Bureau, présidences de commission, rapporteurs généraux, OPECST), " +
    "moins la retenue de l'article 159 du Règlement : un tiers de l'indemnité de fonction sous 2/3 de participation aux " +
    "scrutins solennels d'une session, deux tiers sous la moitié. Retenues maximales théoriques (l'Assemblée ne publie " +
    "pas celles appliquées, les excuses légales ne sont pas connues) ; retenues en commission et frais de mandat exclus.";

/** Méthodologie de la simulation « retenue de l'art. 159 sur tous les scrutins » (vues `agg_*_remuneration_simulation`). */
export const REMUNERATION_SIMULATION_METHODOLOGIE =
    "SIMULATION, pas une règle en vigueur : la retenue de l'article 159 (un tiers de l'indemnité de fonction sous 2/3 de " +
    "participation, deux tiers sous la moitié) calculée sur tous les scrutins publics de chaque session, ordinaires et " +
    "solennels, au lieu des seuls scrutins solennels. Motions de censure et Congrès exclus ; participation = pour, contre " +
    "ou abstention, délégation comprise ; scrutins où le député ne pouvait pas voter retirés du compte. Cas : sessions " +
    "terminées d'au moins 10 votes solennels pour le député.";
