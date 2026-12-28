import { defineStat } from "@/app/(ui)/_shared/statistics/catalog/define-stat";
import { StatDefinition } from "@/app/(ui)/_shared/statistics/catalog/stat-definition.types";
import { REMUNERATION_METHODOLOGIE } from "@/app/(ui)/_shared/statistics/catalog/domains/remuneration.methodologie";

// Branché sur de vraies tables agrégées (agg_groupes_stats_parite,
// agg_groupes_effectifs_legislature, agg_groupes_stats_cohesion_mensuelle),
// voir STAT_HANDLERS dans app/api/statistics/[domain]/[statId]/route.ts.

/** Méthodologie commune des stats de présence des groupes (vues `agg_groupes_presence*` de deputydex-data). */
const GROUPES_PRESENCE_METHODOLOGIE =
    "Jour attendu : séance publique avec au moins un scrutin public (hors motions de censure), ou convocation en " +
    "commission d'un organe dont le député est membre. Présent : vote personnel (hors délégation), prise de parole ou interruption en séance, " +
    "présence en commission. Chaque jour compte pour le groupe du député CE JOUR-LÀ ; taux pondéré (somme des jours " +
    "présents ÷ somme des jours attendus de tous les membres), pas la moyenne des taux individuels. « Toutes » : " +
    "chaque groupe de chaque législature à part (« RN · 16ᵉ »), sans fusion — un groupe n'est pas identifiable " +
    "d'une législature à l'autre (identifiants et sigles qui changent). Non inscrits " +
    "exclus du classement.";

/** Méthodologie commune du bilan des votes des groupes (vue `agg_groupes_stats_votes_bilan` de deputydex-data). */
const VOTES_BILAN_METHODOLOGIE =
    "Pour, contre, abstention, non-votant : votes publiés par l'Assemblée, comptés pour le groupe du député au " +
    "moment du vote, délégations comprises. Non-votant : uniquement les cas où le député ne pouvait pas voter " +
    "(membre du Gouvernement, présidence de l'Assemblée ou de la séance). Absent : l'open data ne liste pas les " +
    "absents ; un absent est un membre du groupe à la date du scrutin sans aucun vote enregistré. Sur la plupart " +
    "des scrutins (amendements), seule une partie des député·es vote : les absents dominent le total. Scrutins " +
    "participés : scrutins où au moins un membre a voté pour, contre ou abstention, parmi ceux tenus pendant que " +
    "le groupe existait.";

/** Méthodologie commune des stats de cohésion (vues `agg_groupes_stats_cohesion_*` de deputydex-data). */
const COHESION_METHODOLOGIE =
    "Position majoritaire : la position (pour, contre ou abstention) la plus choisie par les membres du groupe " +
    "sur un scrutin. Part des votes alignés = votes suivant cette position ÷ votes du groupe (pour + contre + " +
    "abstention), calculée scrutin par scrutin puis moyennée sans pondération (chaque scrutin compte autant). " +
    "Scrutins publics de l'Assemblée seulement (motions de censure et Congrès exclus) ; un scrutin ne compte " +
    "que si au moins 5 membres du groupe y ont voté.";

/** Classement des groupes sur UNE composante de la présence (même colonne que `agg_assemblee_presence`). */
function presenceComposante(slug: string, title: string, description: string, calcul: string, keywords: string[]): StatDefinition {
    return defineStat("groupes", slug, {
        scope: "aggregate",
        title,
        category: "Présence",
        keywords: ["présence", "tous les groupes", ...keywords],
        description,
        methodology: GROUPES_PRESENCE_METHODOLOGIE + " " + calcul,
        dataShape: "distribution",
        excludedDisplayTypes: ["pie", "donut"],
        unit: "%",
        chartVariant: "parliament-group",
        allLegislatures: true,
    });
}

export const GROUPES_STATS: StatDefinition[] = [
    defineStat("groupes", "parite", {
        scope: "entity",
        title: "Parité au sein du groupe",
        category: "Composition",
        keywords: ["parité", "genre", "groupe", "composition"],
        description: "Nombre d'hommes et de femmes au sein de ce groupe parlementaire précis.",
        methodology: "Nombre de membres du groupe par genre déclaré : ceux d'aujourd'hui pour la législature en cours, " +
            "ceux du dernier jour pour une législature terminée.",
        dataShape: "distribution",
        unit: "membres",
        entityIdLabel: "Choisir un groupe",
        // PAS de chartVariant "parliament-group" ici : les items sont
        // "Hommes"/"Femmes", pas des groupes — le variant les colorerait
        // tous les deux en gris par défaut (aucune correspondance trouvée),
        // ce qui est pire que la palette générique.
    }),
    defineStat("groupes", "effectifs", {
        scope: "aggregate",
        title: "Effectifs par groupe",
        category: "Composition",
        keywords: ["effectifs", "taille", "membres", "tous les groupes"],
        description: "Compare la taille des différents groupes parlementaires pour situer leur poids respectif à l'Assemblée.",
        methodology: "Nombre de membres actuellement recensés (dernière composition connue), par groupe parlementaire.",
        dataShape: "distribution",
        unit: "membres",
        // Un item par groupe (label = code/libellé du groupe) — le cas
        // d'usage exact du variant.
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "cumul-mandats", {
        scope: "aggregate",
        title: "Ancienneté moyenne par groupe",
        category: "Composition",
        keywords: ["ancienneté", "mandat", "cumul", "expérience", "tous les groupes"],
        description: "Ancienneté moyenne à l'Assemblée des membres actuels de chaque groupe parlementaire.",
        methodology: "Pour chaque membre actuel du groupe : somme des durées de ses appartenances à un groupe parlementaire, sur toutes les législatures présentes dans la base (l'ancienneté est donc bornée par la profondeur historique des données) ; puis moyenne par groupe. Non inscrits et groupes sans membre actuel exclus.",
        dataShape: "distribution",
        excludedDisplayTypes: ["pie", "donut"],
        unit: "ans",
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "cohesion", {
        scope: "entity",
        title: "Évolution de la cohésion",
        category: "Cohésion",
        keywords: ["cohésion", "vote", "évolution", "groupe"],
        description: "Montre si les membres de ce groupe suivent de plus en plus, ou de moins en moins, la " +
            "position majoritaire du groupe au fil des mois.",
        methodology: COHESION_METHODOLOGIE + " Calculée mois par mois pour le groupe sélectionné.",
        dataShape: "timeseries",
        unit: "%",
        entityIdLabel: "Choisir un groupe",
        // Une seule série = le groupe sélectionné — colore la courbe avec sa
        // couleur (voir StatViewer, qui résout le code du groupe depuis le
        // contexte pour le passer en `groupLabel`).
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "cohesion-legislature", {
        scope: "aggregate",
        title: "Cohésion des groupes",
        category: "Cohésion",
        keywords: ["cohésion", "vote", "alignement", "discipline", "tous les groupes"],
        description: "Compare, pour chaque groupe parlementaire, la part des votes de ses membres qui suivent la position majoritaire du groupe.",
        methodology: COHESION_METHODOLOGIE + " Sur l'ensemble de la législature ; les groupes sans membre actuel (renommés/dissous en cours de législature) sont exclus.",
        dataShape: "distribution",
        excludedDisplayTypes: ["pie", "donut"],
        unit: "%",
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "cohesion-hix-legislature", {
        scope: "aggregate",
        title: "Indice de cohésion de Hix des groupes",
        category: "Cohésion",
        keywords: ["cohésion", "vote", "hix", "agreement index", "indice", "tous les groupes"],
        description: "Indice de cohésion utilisé en science politique (Hix, Noury et Roland) : 100 quand tout le groupe vote pareil, 0 quand il se partage en trois tiers égaux entre pour, contre et abstention.",
        methodology: COHESION_METHODOLOGIE + " Indice par scrutin = (votes alignés − ½ × autres votes) ÷ votes du groupe, ramené sur 100, puis moyenné sans pondération. Plus sévère que la part des votes alignés (un groupe à 8 pour et 2 contre : 80 % de votes alignés, indice 70), même classement. Les groupes sans membre actuel sont exclus.",
        dataShape: "distribution",
        excludedDisplayTypes: ["pie", "donut"],
        unit: "/ 100",
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "cohesion-evolution-groupes", {
        scope: "aggregate",
        title: "Évolution de la cohésion, tous groupes",
        category: "Cohésion",
        keywords: ["cohésion", "évolution", "tous les groupes"],
        description: "Compare, mois par mois, la part des votes alignés sur la position majoritaire du groupe, pour tous les groupes parlementaires de la législature.",
        methodology: COHESION_METHODOLOGIE + " Calculée mois par mois pour chaque groupe. Un groupe renommé/dissous en cours de législature (ex: SOC-NUPES → SOC) apparaît comme deux séries distinctes, chacune sur sa propre période.",
        dataShape: "multi-series",
        unit: "%",
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "positions-de-vote", {
        scope: "aggregate",
        title: "Positions de vote par groupe",
        category: "Votes",
        keywords: ["positions", "vote", "pour", "contre", "abstention", "tous les groupes"],
        description: "Compare, pour chaque groupe parlementaire, la part de votes exprimés pour / contre / en abstention sur les scrutins publics de la législature.",
        methodology: "Pour chaque groupe : part de ses votes qui sont \"pour\" / \"contre\" / \"abstention\", sur le total de ses votes exprimés (pour + contre + abstention), délégations comprises, sur les scrutins publics de la législature (motions de censure et Congrès exclus) — non-votants exclus du calcul. Les groupes sans membre actuel (renommés/dissous en cours de législature) sont exclus.",
        dataShape: "multi-series",
        unit: "%",
        // Un item par groupe (nom de série = code/libellé du groupe) — même
        // cas d'usage que groupes.effectifs.
        chartVariant: "parliament-group",
        // Pour + contre + abstention = 100 % des votes exprimés du groupe : empilables.
        stackable: true,
    }),
    defineStat("groupes", "expression-votes", {
        scope: "aggregate",
        title: "Taux d'expression aux scrutins",
        category: "Votes",
        keywords: ["expression", "suffrages exprimés", "abstention", "scrutins", "tous les groupes"],
        description: "Quand les député·es d'un groupe votent, part de leurs votes qui sont des suffrages exprimés (« pour » ou « contre ») plutôt que des abstentions. L'abstention est un vote, mais pas un suffrage exprimé : elle ne compte pas dans le calcul de la majorité.",
        methodology: "Pour chaque groupe : (votes pour + contre) / (votes pour + contre + abstentions), délégations comprises, sur les scrutins publics de la législature (motions de censure et Congrès exclus). Les député·es absent·es ou non-votant·es (président·e de l'Assemblée ou de séance, membres du gouvernement) ne comptent pas : la présence aux votes est mesurée par \"Taux de participation\" (groupes.participation). Le complément à 100 % est la part d'abstentions. Les groupes sans membre actuel (renommés/dissous en cours de législature) sont exclus.",
        dataShape: "distribution",
        excludedDisplayTypes: ["pie", "donut"],
        unit: "%",
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "bilan-votes", {
        scope: "aggregate",
        title: "Bilan des votes par groupe",
        category: "Votes",
        keywords: ["bilan", "pour", "contre", "abstention", "non-votant", "absent", "nombre", "votes", "tous les groupes"],
        description: "Combien de fois les député·es de chaque groupe ont voté pour, contre, se sont abstenu·es, étaient non-votant·es ou absent·es, sur l'ensemble des scrutins de la législature.",
        methodology: VOTES_BILAN_METHODOLOGIE + " Groupes rangés de la gauche vers la droite de l'hémicycle ; non-inscrits et groupes sans membre actuel (renommés/dissous en cours de législature) exclus.",
        dataShape: "multi-series",
        unit: "votes",
        chartVariant: "parliament-group",
        // Les cinq positions d'un groupe sont les parts d'un même total : empilables.
        stackable: true,
    }),
    defineStat("groupes", "presents-absents", {
        scope: "aggregate",
        title: "Présents et absents par groupe",
        category: "Votes",
        keywords: ["présents", "absents", "bilan", "votants", "non-votant", "nombre", "votes", "tous les groupes"],
        description: "Pour chaque groupe, le nombre de positions « présent » (pour, contre, abstention et non-votant additionnés) face au nombre d'absences, sur l'ensemble des scrutins de la législature.",
        methodology: VOTES_BILAN_METHODOLOGIE + " Présents = pour + contre + abstention + non-votant. Groupes rangés de la gauche vers la droite de l'hémicycle ; non-inscrits et groupes sans membre actuel exclus.",
        dataShape: "multi-series",
        unit: "votes",
        chartVariant: "parliament-group",
        // Présents + absents = toutes les positions du groupe : empilables.
        stackable: true,
    }),
    defineStat("groupes", "presents-absents-pct", {
        scope: "aggregate",
        title: "Part de présents et d'absents par groupe",
        category: "Votes",
        keywords: ["présents", "absents", "taux", "part", "pourcentage", "bilan", "tous les groupes"],
        description: "Pour chaque groupe, la part des positions « présent » (pour, contre, abstention et non-votant) et la part des absences : comparable entre groupes de tailles différentes.",
        methodology: VOTES_BILAN_METHODOLOGIE + " Part des présents = (pour + contre + abstention + non-votant) / toutes les positions, arrondie au dixième ; la part des absents complète à 100 %. Non-inscrits et groupes sans membre actuel exclus.",
        dataShape: "multi-series",
        unit: "%",
        chartVariant: "parliament-group",
        stackable: true,
    }),
    defineStat("groupes", "scrutins-participes", {
        scope: "aggregate",
        title: "Scrutins auxquels chaque groupe a participé",
        category: "Votes",
        keywords: ["scrutins", "participation", "nombre", "tous les groupes"],
        description: "Nombre de scrutins de la législature où au moins un·e député·e du groupe a voté pour, contre ou s'est abstenu·e.",
        methodology: VOTES_BILAN_METHODOLOGIE + " Non-inscrits et groupes sans membre actuel exclus.",
        dataShape: "distribution",
        excludedDisplayTypes: ["pie", "donut"],
        unit: "scrutins",
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "bilan-votes-groupe", {
        scope: "entity",
        title: "Bilan des votes du groupe",
        category: "Votes",
        keywords: ["bilan", "pour", "contre", "abstention", "non-votant", "absent", "nombre", "votes", "groupe"],
        description: "Combien de fois les député·es de ce groupe ont voté pour, contre, se sont abstenu·es, étaient non-votant·es ou absent·es sur la législature.",
        methodology: VOTES_BILAN_METHODOLOGIE,
        dataShape: "distribution",
        unit: "votes",
        entityIdLabel: "Choisir un groupe",
        // Pas de chartVariant "parliament-group" : les items sont des positions, pas des groupes.
    }),
    defineStat("groupes", "participation", {
        scope: "aggregate",
        title: "Taux de participation aux scrutins, délégations comprises",
        category: "Votes",
        keywords: ["participation", "présence", "scrutins", "tous les groupes"],
        description: "Compare, pour chaque groupe parlementaire, la part des scrutins auxquels ses membres ont effectivement pris part (pour, contre ou abstention) parmi ceux où ils étaient éligibles à voter.",
        methodology: "Votes par délégation compris : un vote émis par un collègue compte. C'est la seule différence avec la participation des statistiques de présence, qui ne garde que les votes personnels et donne donc un taux plus bas. Moyenne pondérée par le nombre de scrutins éligibles (pas une moyenne simple des mois), par groupe, sur la législature — les groupes sans membre actuel (renommés/dissous en cours de législature) sont exclus.",
        dataShape: "distribution",
        excludedDisplayTypes: ["pie", "donut"],
        unit: "%",
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "participation-evolution", {
        scope: "entity",
        title: "Évolution de la participation",
        category: "Votes",
        keywords: ["participation", "évolution", "groupe"],
        description: "Montre si les membres de ce groupe participent de plus en plus, ou de moins en moins, aux scrutins au fil des mois.",
        methodology: "Taux de participation moyen des député·es du groupe sélectionné (scrutins effectivement votés, délégations comprises, parmi ceux où ils étaient éligibles), calculé mois par mois. Un groupe renommé/dissous en cours de législature (ex: UDR → UDDPLR, SOC-NUPES → SOC) apparaît sous plusieurs codes distincts, chacun avec sa propre période — ce n'est pas un artefact, choisir l'un ou l'autre montre la période correspondante.",
        dataShape: "timeseries",
        unit: "%",
        entityIdLabel: "Choisir un groupe",
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "participation-evolution-groupes", {
        scope: "aggregate",
        title: "Évolution de la participation, tous groupes",
        category: "Votes",
        keywords: ["participation", "évolution", "tous les groupes"],
        description: "Compare, mois par mois, le taux de participation aux scrutins de tous les groupes parlementaires de la législature.",
        methodology: "Taux de participation moyen des député·es, calculé mois par mois pour chaque groupe. Un groupe renommé/dissous en cours de législature (ex: SOC-NUPES → SOC) apparaît comme deux séries distinctes, chacune sur sa propre période.",
        dataShape: "multi-series",
        unit: "%",
        chartVariant: "parliament-group",
    }),

    // ── Rémunération ──────────────────────────────────────────────────────
    defineStat("groupes", "remuneration", {
        scope: "aggregate",
        title: "Rémunération moyenne par groupe",
        category: "Rémunération",
        keywords: ["rémunération", "salaire", "indemnité", "brut", "argent", "tous les groupes"],
        description: "Brut mensuel moyen estimé d'un·e député·e de chaque groupe : indemnité parlementaire, fonctions rémunérées, moins les retenues pour absence aux votes solennels.",
        methodology: REMUNERATION_METHODOLOGIE + " Chaque jour compte pour le groupe du député ce jour-là ; moyenne pondérée par les mois de mandat. Non-inscrits exclus.",
        dataShape: "distribution",
        excludedDisplayTypes: ["pie", "donut"],
        unit: "€",
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "remuneration-retenues", {
        scope: "aggregate",
        title: "Retenues pour absence, par groupe",
        category: "Rémunération",
        keywords: ["retenue", "absence", "votes solennels", "sanction", "rémunération", "tous les groupes"],
        description: "Retenue mensuelle moyenne estimée par député·e de chaque groupe, pour participation insuffisante aux votes solennels.",
        methodology: REMUNERATION_METHODOLOGIE + " Montant retenu ÷ mois de mandat passés dans le groupe. Non-inscrits exclus.",
        dataShape: "distribution",
        excludedDisplayTypes: ["pie", "donut"],
        unit: "€",
        chartVariant: "parliament-group",
    }),

    // ── Présence ──────────────────────────────────────────────────────────
    defineStat("groupes", "presence", {
        scope: "aggregate",
        allLegislatures: true,
        title: "Taux de présence par groupe",
        category: "Présence",
        keywords: ["présence", "assiduité", "absence", "tous les groupes"],
        description: "Compare, pour chaque groupe, la part des jours où ses député·es étaient attendu·es (séance avec vote, convocation en commission) où ils ont effectivement été présents.",
        methodology: GROUPES_PRESENCE_METHODOLOGIE,
        dataShape: "distribution",
        excludedDisplayTypes: ["pie", "donut"],
        unit: "%",
        chartVariant: "parliament-group",
    }),
    presenceComposante(
        "presence-seance",
        "Présence en séance, par groupe",
        "Compare, pour chaque groupe, la part des jours de séance avec scrutin où ses député·es en mandat ont été vu·es dans l'hémicycle.",
        "Taux = jours de séance avec au moins un scrutin public où le député a voté personnellement, pris la parole, interrompu ou présidé ÷ jours de séance avec scrutin pendant son mandat. Les commissions ne comptent pas. Un jour où l'on n'a voté que des motions de censure n'est pas compté : seuls les votes « pour » y sont enregistrés.",
        ["séance", "hémicycle"],
    ),
    presenceComposante(
        "presence-commission",
        "Présence en commission, par groupe",
        "Compare, pour chaque groupe, la part des réunions de commission où ses député·es membres ont été noté·es présent·es.",
        "Taux = réunions où le député est noté présent ÷ réunions de ses organes (commissions, délégations…) auxquelles il était convoqué. Compté en réunions, pas en jours ; les présents non membres ne comptent pas.",
        ["commission", "réunion"],
    ),
    presenceComposante(
        "presence-excuses-commission",
        "Excusés en commission, par groupe",
        "Compare, pour chaque groupe, la part des réunions de commission où ses député·es membres se sont excusé·es.",
        "Taux = réunions où le député est noté excusé ÷ réunions de ses organes auxquelles il était convoqué. Un excusé n'est pas présent : il est aussi au dénominateur du taux de présence en commission.",
        ["commission", "excusé", "absence"],
    ),
    presenceComposante(
        "presence-scrutins",
        "Participation aux scrutins, par groupe",
        "Compare, pour chaque groupe, la part des scrutins publics auxquels ses député·es ont pris part personnellement, pendant leur mandat.",
        "Taux = votes personnels (pour, contre, abstention, hors délégation) ÷ scrutins publics tenus pendant le mandat. Une journée peut compter des centaines de scrutins : ce taux est bien plus bas que la présence en séance. Les motions de censure ne comptent pas : seuls les « pour » y sont enregistrés, et ne pas voter une censure est un choix politique, pas une absence.",
        ["scrutin", "vote", "participation"],
    ),
    defineStat("groupes", "presence-composantes", {
        scope: "aggregate",
        allLegislatures: true,
        title: "Présence par groupe : séance, commission, scrutins",
        category: "Présence",
        keywords: ["présence", "séance", "commission", "scrutins", "excusés", "tous les groupes"],
        description: "Met côte à côte, pour chaque groupe, la présence en séance, en commission, les excusés et la participation aux scrutins.",
        methodology: GROUPES_PRESENCE_METHODOLOGIE + " Une série par composante (même calcul que les classements « Présence en séance / en commission / Excusés / Participation aux scrutins, par groupe »). Participation aux scrutins : votes personnels, hors délégation, ÷ scrutins publics où le député pouvait voter ; elle se compte en scrutins, pas en jours.",
        dataShape: "multi-series",
        unit: "%",
    }),
    defineStat("groupes", "presence-jours-par-mois", {
        scope: "aggregate",
        allLegislatures: true,
        title: "Jours de présence par mois, par groupe",
        category: "Présence",
        keywords: ["présence", "jours", "volume", "tous les groupes"],
        description: "Jours de présence par mois d'un·e député·e de chaque groupe, en moyenne — toutes sources confondues (vote, prise de parole, commission).",
        methodology: GROUPES_PRESENCE_METHODOLOGIE + " Volume : jours de présence (attendus ou non, un jour compté une fois) ÷ mois-députés actifs (mois avec une séance ou un jour attendu).",
        dataShape: "distribution",
        excludedDisplayTypes: ["pie", "donut"],
        unit: "jours / mois",
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "presence-evolution", {
        scope: "entity",
        title: "Évolution de la présence",
        category: "Présence",
        keywords: ["présence", "évolution", "mensuel", "groupe"],
        description: "Mois par mois, la part des jours attendus où les député·es de ce groupe ont été présent·es.",
        methodology: GROUPES_PRESENCE_METHODOLOGIE,
        dataShape: "timeseries",
        unit: "%",
        entityIdLabel: "Choisir un groupe",
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "presence-scrutins-evolution", {
        scope: "entity",
        title: "Évolution de la participation aux scrutins",
        category: "Présence",
        keywords: ["participation", "scrutins", "votes", "évolution", "mensuel", "groupe"],
        description: "Mois par mois, la part des scrutins publics auxquels les député·es de ce groupe ont voté en personne.",
        methodology: GROUPES_PRESENCE_METHODOLOGIE,
        dataShape: "timeseries",
        unit: "%",
        entityIdLabel: "Choisir un groupe",
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "presence-composantes-groupe", {
        scope: "entity",
        title: "Présence du groupe : séance, commission, scrutins",
        category: "Présence",
        keywords: ["présence", "séance", "commission", "scrutins", "excusés", "assemblée", "groupe"],
        description: "Taux de présence de ce groupe et ses composantes (séance, commission, excusés, scrutins), comparés à l'ensemble de l'Assemblée.",
        methodology: GROUPES_PRESENCE_METHODOLOGIE + " Deux séries : le groupe, puis toute l'Assemblée (même calcul, sur tous les députés). Les non-inscrits n'ont pas de taux de groupe : seule l'Assemblée s'affiche.",
        dataShape: "multi-series",
        excludedDisplayTypes: ["pie", "donut"],
        unit: "%",
        entityIdLabel: "Choisir un groupe",
    }),
    defineStat("groupes", "presence-annee-parlementaire-groupe", {
        scope: "entity",
        title: "Présence du groupe par année parlementaire",
        category: "Présence",
        keywords: ["présence", "année", "parlementaire", "session", "jours", "groupe"],
        description: "Jours de présence par mois d'un·e député·e de ce groupe, en moyenne, pour chaque année parlementaire (1er octobre → 30 septembre).",
        methodology: GROUPES_PRESENCE_METHODOLOGIE + " Valeur = jours de présence des membres ÷ mois-députés actifs de l'année.",
        dataShape: "timeseries",
        excludedDisplayTypes: ["pie", "donut"],
        unit: "jours / mois",
        entityIdLabel: "Choisir un groupe",
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "presence-annee-civile-groupe", {
        scope: "entity",
        title: "Présence du groupe par année civile",
        category: "Présence",
        keywords: ["présence", "année", "civile", "jours", "groupe"],
        description: "Jours de présence par mois d'un·e député·e de ce groupe, en moyenne, pour chaque année civile (janvier → décembre).",
        methodology: GROUPES_PRESENCE_METHODOLOGIE + " Valeur = jours de présence des membres ÷ mois-députés actifs de l'année.",
        dataShape: "timeseries",
        excludedDisplayTypes: ["pie", "donut"],
        unit: "jours / mois",
        entityIdLabel: "Choisir un groupe",
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "presence-evolution-groupes", {
        scope: "aggregate",
        allLegislatures: true,
        title: "Évolution de la présence, tous groupes",
        category: "Présence",
        keywords: ["présence", "évolution", "mensuel", "tous les groupes"],
        description: "Compare, mois par mois, le taux de présence de tous les groupes de la législature.",
        methodology: GROUPES_PRESENCE_METHODOLOGIE + " Un groupe renommé/dissous en cours de législature apparaît comme plusieurs séries, chacune sur sa période.",
        dataShape: "multi-series",
        unit: "%",
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "presence-annee-civile", {
        scope: "aggregate",
        allLegislatures: true,
        title: "Présence par année civile, par groupe",
        category: "Présence",
        keywords: ["présence", "année", "civile", "jours", "tous les groupes"],
        description: "Jours de présence par mois d'un·e député·e, en moyenne, pour chaque groupe et chaque année civile (janvier → décembre).",
        methodology: GROUPES_PRESENCE_METHODOLOGIE + " Valeur = jours de présence ÷ mois-députés actifs de l'année.",
        dataShape: "multi-series",
        unit: "jours / mois",
        chartVariant: "parliament-group",
    }),
    defineStat("groupes", "presence-annee-parlementaire", {
        scope: "aggregate",
        allLegislatures: true,
        title: "Présence par année parlementaire, par groupe",
        category: "Présence",
        keywords: ["présence", "année", "parlementaire", "session", "jours", "tous les groupes"],
        description: "Jours de présence par mois d'un·e député·e, en moyenne, pour chaque groupe et chaque année parlementaire (1er octobre → 30 septembre).",
        methodology: GROUPES_PRESENCE_METHODOLOGIE + " Valeur = jours de présence ÷ mois-députés actifs de l'année.",
        dataShape: "multi-series",
        unit: "jours / mois",
        chartVariant: "parliament-group",
    }),
];
