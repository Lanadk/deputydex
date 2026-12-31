/* eslint-disable */
/**
 * Types des réponses de l'API.
 * FICHIER GÉNÉRÉ par `npm run contrats` dans deputydex-api : ne pas modifier à la main.
 */
type ActivityCalendarDay = {
    date: string;
    count: number;
    level: number;
};

type ActeurDTO = {
    id: string;
    prenom: string | null;
    nom: string | null;
    professionCategorie: string | null;
    dateNaissance: string | null;
};

/** Issues de `mv_amendements_liste`, puis celle d'un amendement resté sans suite dans une législature finie. */
declare const ISSUES_AMENDEMENT: readonly ["adopte", "rejete", "tombe", "non_soutenu", "retire", "irrecevable", "en_cours"];
type AmendementIssueLue = (typeof ISSUES_AMENDEMENT)[number];
type AmendementIssue = AmendementIssueLue | "sans_issue_connue";

/** Issue d'un amendement (voir GLOSSARY.md). */
interface AmendementIssueDTO {
    code: AmendementIssue;
    libelle: string;
}
interface AmendementAuteurDTO {
    type: "depute" | "rapporteur" | "gouvernement";
    /** null pour le Gouvernement. */
    uid: string | null;
    /** « Le Gouvernement » quand il en est l'auteur. */
    nom: string;
    photo: string | null;
    groupeCode: string | null;
}
/** Où l'amendement est examiné. */
type AmendementInstance = "seance" | "commission";
interface AmendementListItemDTO {
    uid: string;
    numero: string | null;
    /** « Article 2 », « Après l'article 2 », « État B ». */
    article: string | null;
    issue: AmendementIssueDTO;
    /** AAAA-MM-JJ */
    dateDepot: string | null;
    instance: AmendementInstance;
    auteur: AmendementAuteurDTO | null;
    dossier: {
        uid: string;
        titre: string | null;
    } | null;
    estSousAmendement: boolean;
    /** L'amendement déplace des crédits du budget. */
    aCredits: boolean;
    /** Début de l'exposé sommaire, en texte brut. */
    extrait: string | null;
}
interface AmendementListPageDTO {
    items: AmendementListItemDTO[];
    total: number;
    page: number;
    pageSize: number;
    pageCount: number;
}

/** Portrait d'un orateur ; photo et groupe absents pour qui n'est pas député. */
interface OrateurDTO {
    uid: string;
    nom: string;
    photo: string | null;
    groupeCode: string | null;
}
/** Débat : un point de l'ordre du jour d'une séance publique. */
interface DebatDTO {
    id: string;
    /** Jour de la séance (AAAA-MM-JJ). */
    jour: string;
    titre: string | null;
    /** Paragraphes prononcés (ceux d'un député, sur sa fiche). */
    paragraphes: number;
    /** null sur la fiche d'un député. */
    orateurs: number | null;
    principauxOrateurs: OrateurDTO[];
}
/** Prise de parole : les paragraphes qui se suivent d'un même orateur. */
interface ParoleDTO {
    /** Identifiant du premier paragraphe. */
    id: string;
    acteurUid: string | null;
    orateur: string;
    photo: string | null;
    groupeCode: string | null;
    /** Membre du Gouvernement. */
    gouvernement: boolean;
    /** Partie du débat (une question, la discussion générale, un article…). */
    rubrique: string | null;
    texte: string;
}
interface DebatDetailDTO extends DebatDTO {
    /** Dossiers législatifs débattus : deux textes peuvent partager un débat. */
    dossiers: {
        uid: string;
        titre: string;
    }[];
    paroles: ParoleDTO[];
}
/** De quoi ouvrir la page d'un débat. */
interface InterventionDebatDTO {
    id: string;
    legislature: number;
}

/** Autre amendement cité sur la page : parent, sous-amendement ou identique. */
interface AmendementLieDTO {
    uid: string;
    numero: string | null;
    auteur: AmendementAuteurDTO | null;
    issue: AmendementIssueDTO;
}
/** Crédits ouverts (+) ou annulés (−), en euros. */
interface CreditsDTO {
    libelle: string;
    /** Autorisations d'engagement. */
    ae: number;
    /** Crédits de paiement. */
    cp: number;
}
interface CreditsProgrammeDTO extends CreditsDTO {
    lignes: CreditsDTO[];
}
interface AmendementCreditsDTO {
    programmes: CreditsProgrammeDTO[];
    soldeAe: number;
    soldeCp: number;
}
interface AmendementScrutinDTO {
    uid: string;
    numero: string | null;
    titre: string | null;
    /** AAAA-MM-JJ */
    date: string | null;
    isAdopte: boolean;
    pour: number | null;
    contre: number | null;
    abstentions: number | null;
    /** Le vote portait sur un amendement identique, et sur celui-ci avec lui. */
    surIdentique: boolean;
}
/** Ce qui s'est dit de l'amendement en séance publique. */
interface AmendementDiscussionDTO {
    debatId: string;
    legislature: number;
    /** AAAA-MM-JJ */
    jour: string;
    titre: string | null;
    paroles: ParoleDTO[];
}
interface AmendementDetailDTO extends Omit<AmendementListItemDTO, "extrait" | "aCredits"> {
    legislature: number;
    /** Commission ou Assemblée qui l'examine. */
    organe: string | null;
    alinea: string | null;
    /** Texte amendé. */
    texte: {
        uid: string;
        libelle: string;
    } | null;
    /** Pourquoi il n'a pas été discuté, quand il est irrecevable. */
    motifIrrecevabilite: {
        libelle: string;
        explication: string | null;
    } | null;
    /** AAAA-MM-JJ */
    dateSort: string | null;
    /** HTML nettoyé : balises de mise en forme seulement, sans attribut de style ni script. */
    dispositifHtml: string | null;
    /** HTML nettoyé, comme `dispositifHtml`. */
    exposeHtml: string | null;
    credits: AmendementCreditsDTO | null;
    cosignataires: {
        uid: string;
        nom: string;
        photo: string | null;
        groupeCode: string | null;
    }[];
    parent: AmendementLieDTO | null;
    sousAmendements: AmendementLieDTO[];
    identiques: AmendementLieDTO[];
    scrutins: AmendementScrutinDTO[];
    discussions: AmendementDiscussionDTO[];
    lienAN: string;
}

/**
 * Ce que proposent les filtres de la liste : chaque choix a au moins un amendement avec les autres filtres.
 * Seule exception, le choix en cours, toujours rendu : son compte peut être 0.
 */
interface AmendementOptionsDTO {
    /** Du plus amendé au moins amendé. */
    dossiers: {
        uid: string;
        titre: string | null;
        amendements: number;
    }[];
    /** L'auteur choisi n'y compte pas : sinon seul son groupe resterait. */
    groupes: {
        code: string;
        amendements: number;
    }[];
    /** Par ordre alphabétique. `nom` : le nom puis le prénom. */
    auteurs: {
        uid: string;
        nom: string;
        amendements: number;
    }[];
}

interface IssuesAmendementsDTO {
    deposes: number;
    adoptes: number;
    rejetes: number;
    tombes: number;
    nonSoutenus: number;
    retires: number;
    irrecevables: number;
    enCours: number;
    /** Adoptés ÷ amendements dont l'issue est connue, en %. */
    tauxAdoption: number;
}
interface AmendementsTotalDTO extends IssuesAmendementsDTO {
    parDeputes: number;
    parRapporteurs: number;
    parGouvernement: number;
    tauxAdoptionDeputes: number;
    tauxAdoptionRapporteurs: number;
    tauxAdoptionGouvernement: number;
}
interface AmendementsGroupeDTO extends IssuesAmendementsDTO {
    groupeUid: string;
    groupeCode: string | null;
}
interface AmendementsDeputeDTO extends IssuesAmendementsDTO {
    uid: string;
    prenom: string | null;
    nom: string | null;
    groupeCode: string | null;
}
interface AmendementsDossierDTO extends IssuesAmendementsDTO {
    dossierUid: string;
    titre: string | null;
}
interface CosignatureDTO {
    groupeCode: string | null;
    cosignataireCode: string | null;
    amendements: number;
    /** En % des amendements du groupe auteur. */
    part: number;
}
/** Amendements déposés en son nom et ceux déposés comme rapporteur : jamais mélangés. */
interface ParRole<T> {
    enSonNom: T[];
    rapporteurs: T[];
}
interface AmendementsDTO {
    legislature: number;
    total: AmendementsTotalDTO | null;
    groupes: ParRole<AmendementsGroupeDTO>;
    deputes: ParRole<AmendementsDeputeDTO>;
    dossiers: AmendementsDossierDTO[];
    cosignatures: CosignatureDTO[];
}

type CalculSqlDTO = {
    fichier: string;
    sql: string;
};

type MesuresLegislatureDTO = {
    legislature: number;
    /** Date du dernier scrutin pris en compte, AAAA-MM-JJ. */
    donneesAu: string | null;
    effectifMoyen: number | null;
    tauxPresence: number | null;
    tauxParticipationScrutins: number | null;
    votesExprimes: number | null;
    votesParDelegation: number | null;
    joursSeanceSansScrutin: number;
    orateursMoyensSansScrutin: number | null;
    presenceMediane: number | null;
    presenceMin: number | null;
    presenceMax: number | null;
    joursAnnoncesNonTenus: number;
    positionsPubliees: number | null;
    positionsContredites: number | null;
};
type MesuresMethodologieDTO = {
    /** De la plus ancienne législature à la plus récente. */
    legislatures: MesuresLegislatureDTO[];
    /** Seuil d'activité par thème du score. */
    seuilsScore: Record<string, number>;
};

interface MesuresParoleDTO {
    camp: string;
    prisesDeParole: number;
    mots: number;
}
interface CampParoleDTO extends MesuresParoleDTO {
    orateurs: number;
}
interface OrateurParoleDTO extends MesuresParoleDTO {
    key: string;
    /** null : intervenant sans fiche à l'Assemblée. */
    acteurUid: string | null;
    nom: string;
}
interface PrisesDeParoleDTO {
    /** Du camp qui prend le plus souvent la parole à celui qui la prend le moins. */
    camps: CampParoleDTO[];
    /** Même ordre. Qui a changé de camp (député puis ministre) a une ligne par camp. */
    orateurs: OrateurParoleDTO[];
}
/** La parole dans un débat, et dans toute sa séance. */
type PrisesDeParoleSeanceDTO = {
    debat: PrisesDeParoleDTO;
    seance: PrisesDeParoleDTO;
};

type DeputeActivityDTO = ActivityCalendarDay[];

type ActivityDossierRefDTO = {
    uid: string;
    titre: string;
    lienAN: string;
};
type ActivityDetailLinksDTO = {
    /** Page de l'objet lui-même (amendement ou scrutin) sur le site de l'AN. */
    lienAN: string | null;
    /** Dossier législatif de l'objet, quand il est connu. */
    dossier: ActivityDossierRefDTO | null;
};

/**
 * Colonne JSON `meta` d'un détail d'activité : ses clés dépendent du domaine
 * (position et titre d'un vote, numéro et sort d'un amendement…).
 */
type ActivityDetailMeta = {
    type: string;
    position?: string;
    titre?: string;
    numero?: string | number;
    sort?: string;
    [key: string]: unknown;
};

type DeputeActivityDetailsDTO = ActivityDetailLinksDTO & {
    date: string;
    domain: "vote" | "scrutin" | "amendement" | "amendement_co";
    refId: string;
    meta: ActivityDetailMeta;
};

type DeputeAmendementStatsDTO = {
    totalDepose: number;
    totalAdopte: number;
    tauxAdoption: number;
};

/** Nombre d'occurrences, taux en %, place en « top N % », ou place parmi les groupes. */
type BadgeUnit = "count" | "percent" | "top_percent" | "rank";
interface DeputeBadgeProgressDTO {
    /** `null` : rien encore, ou pas assez de matière pour mesurer. */
    current: number | null;
    target: number;
    unit: BadgeUnit;
    /** Législature mesurée (taux et classements) ; `null` pour un compteur, cumulé. */
    legislature: number | null;
}
interface BadgeObtentionDTO {
    legislature: number;
    /** Jour d'obtention (AAAA-MM-JJ). */
    earnedOn: string;
    /** Valeur à la fin de cette législature (ou à ce jour), dans l'unité du badge. */
    value: number | null;
}
interface DeputeBadgeDTO {
    id: string;
    label: string;
    description: string;
    /** Forme du badge (un `ArenaBadgeVariant`, saisi dans le référentiel). */
    shape: string;
    /** Jour d'obtention (AAAA-MM-JJ) ; `null` : pas encore obtenu. */
    earnedOn: string | null;
    /** Nombre d'obtentions (0 : pas encore obtenu). */
    timesEarned: number;
    /** Chaque obtention d'un taux ou d'un classement ; vide pour un compteur. */
    history: BadgeObtentionDTO[];
    progress: DeputeBadgeProgressDTO;
}

/** Amendement déposé par un député sur un dossier législatif. */
type DeputeDossierAmendementDTO = {
    uid: string;
    numero: string | null;
    /** Division visée (ex. "Article PREMIER", "Après l'article 3"). */
    division: string | null;
    /** Sort de l'amendement s'il a été examiné, sinon son état (ex. "Irrecevable"). */
    statut: string | null;
    isAdopte: boolean;
    dateDepot: string | null;
    /** Exposé sommaire en texte brut. */
    exposeSommaire: string | null;
    lienAN: string;
    /** Texte amendé (voir GLOSSARY.md) */
    texte: {
        uid: string;
        /** Ex. "Projet de loi n° 1906 · 1ère lecture AN" */
        libelle: string;
    };
};

/** Rôle de rapporteur tenu par un député à une étape d'un dossier législatif. */
type DeputeRapporteurDTO = {
    /** Ex. "rapporteur", "rapporteur pour avis" */
    type: string | null;
    /** Libellé de l'étape, ex. "1ère lecture AN" */
    etape: string;
};
/** Contributions d'un député à un dossier législatif, sur une législature (voir GLOSSARY.md). */
type DeputeDossierContributionDTO = {
    dossierUid: string;
    titre: string;
    procedure: string | null;
    nbDeposes: number;
    nbAdoptes: number;
    nbCosignes: number;
    isAuteurTexte: boolean;
    isCosignataireTexte: boolean;
    rapporteurs: DeputeRapporteurDTO[];
    /** Date ISO de la contribution la plus récente, si connue. */
    derniereActivite: string | null;
    lienAN: string;
};

type DeputeIdentityDTO = {
    uid: string;
    prenom: string | null;
    nom: string | null;
    civilite: string | null;
    dateNaissance: string | null;
    age: number | null;
    professionLibelle: string | null;
    professionCategorie: string | null;
    professionFamille: string | null;
    photoUrl: string | null;
    groupeCode: string | null;
    groupeLabel: string | null;
    groupeActif: boolean;
    region: string | null;
    departement: string | null;
    numCirco: string | null;
    legislature: number;
    lienAN: string;
    lienHatvp: string | null;
};

type DeputeListItemDTO = {
    uid: string;
    prenom: string | null;
    nom: string | null;
    groupeCode: string | null;
    groupeLabel: string | null;
    photoPath: string | null;
};

type DeputeMandatDTO = {
    uid: string;
    typeOrgane: string;
    libQualite: string;
    dateDebut: string;
    dateFin: string | null;
    organeUid: string;
    legislature: number;
    dureeAns: number | null;
};

type DeputeRecentVoteDTO = {
    scrutinUid: string;
    titre: string | null;
    date: string | null;
    position: string;
    groupePosition: string | null;
    isRebel: boolean;
    /** Page du scrutin sur le site de l'AN. */
    lienAN: string | null;
};

interface DeputeAgeDTO {
    deputeUid: string;
    age: number;
}
interface DeputesAgeExtremesDTO {
    plusJeune: DeputeAgeDTO | null;
    /** null si un seul député a un âge connu cette législature (même personne que plusJeune) */
    plusAge: DeputeAgeDTO | null;
}

type DeputesCardDTO = {
    deputeUID: string;
    deputeFullName: string;
    deputeGroupeCode: string;
    deputeImage: string;
    deputeRole: string | null;
};

/** Unité de la valeur brute d'un thème du score : un taux, ou un nombre rapporté à la durée du mandat. */
type ScoreUnite = "pourcentage" | "par_mois" | "par_an";
/** Un thème du score d'un député (ex. votes solennels, questions au Gouvernement). */
interface DeputeScoreComposanteDTO {
    id: string;
    label: string;
    /** Ce que le thème mesure, en une phrase. */
    description: string;
    /** Poids dans le score global, en % (la somme des poids vaut 100). */
    poids: number;
    /**
     * Score du thème sur 100 : pourcentage de députés de la législature qu'il
     * devance (un ex æquo n'est pas devancé). null = sous le seuil ou sans
     * donnée (thème ignoré, poids redistribué).
     */
    score: number | null;
    /** Rang parmi les députés classés sur ce thème (1 = le premier) ; null avec un score null. */
    rang: number | null;
    /** Nombre de députés classés sur ce thème. */
    effectif: number | null;
    /** Valeur brute mesurée (ex. 92 pour 92 %), dans l'unité `unite`. */
    valeur: number | null;
    unite: ScoreUnite;
}
/**
 * Score d'un député sur 100, pour une législature : son classement sur la
 * moyenne pondérée des scores de ses thèmes. Une première idée du député, pas
 * un jugement.
 */
interface DeputeScoreDTO {
    /** Pourcentage de députés de la législature qu'il devance (un ex æquo n'est pas devancé) ; null = pas assez de données. */
    score: number | null;
    /** Rang parmi les députés classés (1 = le premier). */
    rang: number | null;
    /** Nombre de députés classés. */
    effectif: number | null;
    /** Ses thèmes, du plus lourd au plus léger ; vide sans score sur la législature. */
    composantes: DeputeScoreComposanteDTO[];
    /** A présidé l'Assemblée pendant la législature : il n'a pas de score, faute de pouvoir le comparer aux autres. */
    presideAssemblee: boolean;
}

/** Activité récente d'un député sur la période (voir `DeputesTendancesDTO`). */
type DeputeTendanceLigneDTO = {
    depute: DeputesCardDTO;
    votesExprimes: number;
    votesRebelles: number;
    amendementsDeposes: number;
};
/** Le député en tête d'un classement, et sa valeur. */
type DeputeTendanceDTO = {
    depute: DeputesCardDTO;
    valeur: number;
};
/**
 * « Ce mois-ci » : les 30 jours qui finissent au dernier scrutin de la
 * législature (dates AAAA-MM-JJ ; `periode` null s'il n'y a aucune activité).
 */
type DeputesTendancesDTO = {
    periode: {
        debut: string;
        fin: string;
    } | null;
    /** Nombre de scrutins sur la période. */
    scrutins: number;
    /** A pris part au plus grand nombre de scrutins (pour, contre ou abstention). */
    assidu: DeputeTendanceDTO | null;
    /** A le plus souvent voté contre la position majoritaire de son groupe. */
    rebelle: DeputeTendanceDTO | null;
    /** A déposé le plus d'amendements (en auteur). */
    amendements: DeputeTendanceDTO | null;
};

type DeputeVoteStatsDTO = {
    totalVotes: number;
    totalPour: number;
    totalContre: number;
    totalAbstentions: number;
    totalNonVotants: number;
    rebelVotesCount: number;
    tauxFidelite: number | null;
    /** % des scrutins où il pouvait voter (délégations comprises), à une décimale. */
    tauxParticipation: number | null;
    /** Scrutins tenus pendant son mandat, moins ceux où il ne pouvait pas voter. `null` si la donnée manque. */
    scrutinsVotables: number | null;
    /** Pour + contre + abstention, délégations comprises. `null` si la donnée manque. */
    votesExprimes: number | null;
    votesParDelegation: number | null;
};

/** Un thème du score, avec son poids par défaut. */
interface ScoreBaremeThemeDTO {
    id: string;
    label: string;
    /** Ce que le thème mesure, en une phrase. */
    description: string;
    /** Poids par défaut, en % (la somme des poids vaut 100). */
    poids: number;
}
/** Un scénario de barème proposé à l'utilisateur. */
interface ScoreBaremeScenarioDTO {
    id: string;
    label: string;
    description: string;
    /** Le barème par défaut (ses poids sont ceux des thèmes). */
    parDefaut: boolean;
    /** Poids en %, pour chaque thème de `ScoreBaremeDTO.themes` (0 : non compté) ; la somme vaut 100. */
    poids: Record<string, number>;
}
/** Percentiles d'un député, dans l'ordre de `ScoreBaremeDTO.themes`. */
interface ScoreBaremeDeputeDTO {
    uid: string;
    /** Son groupe principal sur la législature. */
    groupeUid: string | null;
    /** De 0 à 1 ; null : non classé sur ce thème. */
    percentiles: (number | null)[];
}
/**
 * De quoi recalculer côté client le score global des députés et des groupes
 * d'une législature avec un barème choisi : seule la pondération finale
 * dépend des poids, les percentiles par thème n'en dépendent pas.
 */
interface ScoreBaremeDTO {
    /** Du plus lourd au plus léger. */
    themes: ScoreBaremeThemeDTO[];
    /** Dans l'ordre d'affichage ; le barème par défaut en fait partie. */
    scenarios: ScoreBaremeScenarioDTO[];
    deputes: ScoreBaremeDeputeDTO[];
    /** Groupes qui comptent dans le classement des groupes. */
    groupes: {
        uid: string;
        code: string;
    }[];
}

/** Un thème qu'on peut choisir pour le classement, du plus lourd au plus léger. */
interface ScoreThemeOptionDTO {
    id: string;
    label: string;
    /** Ce que le thème mesure, en une phrase. */
    description: string;
    unite: ScoreUnite;
}
/** Ce qui est commun aux classements des députés et des groupes. */
interface ScoreClassementDTO<L> {
    /** `THEME_GLOBAL` ou l'id d'un thème. */
    theme: string;
    /** Unité de `valeur` sur un thème ; null sur le score global. */
    unite: ScoreUnite | null;
    /** Nombre de classés (avec un rang). */
    effectif: number;
    themes: ScoreThemeOptionDTO[];
    /** Classés par rang, puis les non classés. */
    lignes: L[];
}
interface DeputeClassementLigneDTO {
    uid: string;
    prenom: string | null;
    nom: string | null;
    photoPath: string | null;
    /** Son groupe principal sur la législature. */
    groupeCode: string | null;
    groupeLabel: string | null;
    /** Sur 100 ; null = non classé. */
    score: number | null;
    rang: number | null;
    /** Valeur brute du thème ; null sur le score global. */
    valeur: number | null;
}
type DeputesClassementDTO = ScoreClassementDTO<DeputeClassementLigneDTO>;

/** « attention » : un obstacle qui n'arrête pas le texte. */
type DossierTonDTO = "succes" | "attention" | "echec" | "neutre";
/** « navette » : une chambre l'a adopté, le parcours continue ; « adopte » : définitivement ; « caduc » : la législature s'est terminée avant la fin de l'examen ; « travaux » : aucun texte à voter (rapport, mission…). */
type DossierStatutDTO = "depose" | "examen" | "navette" | "adopte" | "rejete" | "promulgue" | "retire" | "caduc" | "travaux";
type DossierChambreDTO = "assemblee" | "senat";
interface DossierPersonneDTO {
    uid: string;
    nom: string;
    photo: string | null;
    groupeCode: string | null;
}
/** Une étape de la frise : où le texte est passé, et où il en est. */
interface DossierJalonDTO {
    id: string;
    label: string;
    /** Résultat ou date, en toutes lettres. */
    detail: string | null;
    etat: "fait" | "en_cours" | "a_venir";
    ton: DossierTonDTO;
    /** `null` : commission mixte, Conseil constitutionnel, promulgation. */
    chambre: DossierChambreDTO | null;
}
interface DossierTexteDTO {
    uid: string;
    libelle: string;
    /** AAAA-MM-JJ */
    date: string | null;
    url: string | null;
}
interface DossierDebatDTO {
    id: string;
    legislature: number;
    /** AAAA-MM-JJ */
    jour: string;
    prisesDeParole: number;
    orateurs: number;
}
interface DossierScrutinDTO {
    uid: string;
    pour: number | null;
    contre: number | null;
    abstentions: number | null;
}
/** Un moment de l'histoire du dossier. */
interface DossierEvenementDTO {
    id: string;
    /** AAAA-MM-JJ */
    date: string;
    titre: string;
    description: string | null;
    /** Lecture ou phase : « 1ère lecture AN ». */
    etape: string;
    ton: DossierTonDTO;
    personnes: DossierPersonneDTO[];
    textes: DossierTexteDTO[];
    debats: DossierDebatDTO[];
    /** Scrutin sur l'ensemble du texte. */
    scrutin: DossierScrutinDTO | null;
    /** Autres scrutins publics : articles, amendements, motions. */
    autresScrutins: number;
    /** Amendements examinés à cette étape, commission et hémicycle séparés. */
    amendements: {
        instance: "seance" | "commission";
        legislature: number;
        deposes: number;
        adoptes: number;
    }[];
    /** Page officielle : Légifrance, Conseil constitutionnel. */
    lien: {
        label: string;
        url: string;
    } | null;
}
interface DossierParticipantDTO extends DossierPersonneDTO {
    /** « Auteur », « Rapporteur », « Gouvernement »… */
    roles: string[];
    amendements: number;
    amendementsAdoptes: number;
    prisesDeParole: number;
}
interface DossierEtatDTO {
    statut: DossierStatutDTO;
    /** Où en est le texte aujourd'hui, pas son dernier vote : celui-ci est dans `detail`. */
    libelle: string;
    /** Jour de ce que dit `libelle`, AAAA-MM-JJ. `null` tant que le parcours continue. */
    date: string | null;
    detail: string | null;
}
interface DossierDetailDTO {
    uid: string;
    legislature: number;
    titre: string;
    procedure: string | null;
    /** Commission saisie au fond. */
    commission: string | null;
    etatAvancement: DossierEtatDTO;
    /** Le texte a été examiné par les deux chambres : la frise montre ses allers-retours. */
    enDeuxChambres: boolean;
    jalons: DossierJalonDTO[];
    auteurs: DossierPersonneDTO[];
    cosignataires: number;
    /** Le texte présenté par son rapporteur ou son auteur, à l'ouverture du premier débat. */
    presentation: {
        extrait: string;
        auteur: DossierPersonneDTO;
        role: string;
        debatId: string;
        legislature: number;
        jour: string;
    } | null;
    /** Dans l'ordre chronologique. */
    evenements: DossierEvenementDTO[];
    /** Les rapporteurs d'abord, puis les plus actifs ; cent au plus. */
    participants: DossierParticipantDTO[];
    totalParticipants: number;
    groupes: {
        code: string;
        deposes: number;
        adoptes: number;
    }[];
    textes: DossierTexteDTO[];
    /** Ce que comptent les listes du dossier, de la législature la plus récente à la plus ancienne. */
    totaux: {
        legislature: number;
        amendements: number;
        scrutins: number;
        debats: number;
    }[];
    lienAN: string;
    lienSenat: string | null;
}

/** Familles de procédures, plus lisibles que les vingt libellés de l'open data. */
type DossierTypeDTO = "projet_loi" | "proposition_loi" | "budget" | "constitution" | "traite" | "resolution" | "travaux" | "autre";
interface DossierListItemDTO {
    uid: string;
    titre: string;
    procedure: string | null;
    etat: DossierEtatDTO;
    /** AAAA-MM-JJ de la dernière étape déjà passée. */
    derniereActivite: string | null;
    amendements: number;
    scrutins: number;
    debats: number;
    /** Rapporteurs au fond de la dernière lecture à l'Assemblée ; vide s'il n'y en a pas. */
    rapporteurs: DossierPersonneDTO[];
}
interface DossierListPageDTO {
    items: DossierListItemDTO[];
    total: number;
    page: number;
    pageSize: number;
    pageCount: number;
}

type GroupeActivityDTO = ActivityCalendarDay[];

type GroupeActivityDetailsDTO = ActivityDetailLinksDTO & {
    date: string;
    domain: 'vote' | 'scrutin' | 'amendement' | 'amendement_co';
    refId: string;
    meta: ActivityDetailMeta;
};

/** Même forme qu'un badge de député : les deux étuis se lisent de la même façon. */
type GroupeBadgeDTO = DeputeBadgeDTO;

type GroupeCardDTO = {
    groupeId: string;
    groupeCode: string;
    groupeLabel: string;
    groupePresidentFullName: string;
    groupeQualitySexLabel: string;
    groupeCountMembers: number;
    groupeImg: string | null;
    groupeHref: string;
    groupePosition: 'Droite' | 'Centre' | 'Gauche' | null;
};

interface GroupeClassementLigneDTO {
    code: string;
    label: string;
    /** Médiane des scores de ses membres classés ; null sans membre classé. */
    score: number | null;
    /** null : groupe de moins de 15 membres, ou sans score. */
    rang: number | null;
    /** Médiane des valeurs de ses membres classés ; null sur le score global. */
    valeur: number | null;
    /** Membres classés. */
    nbDeputes: number | null;
}
type GroupesClassementDTO = ScoreClassementDTO<GroupeClassementLigneDTO>;

type GroupeCohesionDTO = {
    /** Part des votes alignés, mois par mois, en % (1 décimale). */
    evolutionCohesionLegislature: {
        key: string;
        value: number;
    }[];
    /** Part des votes du groupe qui suivent sa position majoritaire, en % entier — la mesure mise en avant. */
    tauxAlignementLegislature: number | null;
    /** Indice de cohésion de Hix, sur 100 (100 = unanimité, 0 = groupe partagé en trois tiers égaux). */
    indiceHixLegislature: number | null;
    nbScrutinsCouverts: number | null;
    tauxParticipationLegislature: number | null;
    tauxProximiteGouvernement: number | null;
};

type GroupeComportementDTO = {
    evolutionParticipationLegislature: {
        key: string;
        value: number;
    }[];
};

type GroupeBreakdownItem = {
    label: string;
    acteursCount: number;
    percentInGroupe: number;
};
type GroupeExtremeAge = {
    nom: string;
    age: number;
};
type GroupeCompositionDTO = {
    countActifMembers: number | null;
    averageMemberAge: number | null;
    averageFemmePercent: number | null;
    averageCumulatedMandat: number | null;
    trancheAge: GroupeBreakdownItem[];
    parite: {
        homme: number;
        femme: number;
    } | null;
    topDepartementsElection: {
        label: string;
        count: number;
    }[];
    topDepartementsNaissance: {
        label: string;
        count: number;
    }[];
    topPaysNaissance: {
        label: string;
        count: number;
    }[];
    professionFamilles: {
        totalActeursCount: number;
        data: GroupeBreakdownItem[];
    };
    professionCategories: {
        totalActeursCount: number;
        data: GroupeBreakdownItem[];
    };
    extremes: {
        plusAge: GroupeExtremeAge | null;
        plusJeune: GroupeExtremeAge | null;
    };
};

type GroupeInfosDTO = {
    legislature: number;
    groupeLabel: string;
    groupeCode: string;
    groupePosition: 'Droite' | 'Centre' | 'Gauche' | null;
    groupeCountMembers: number;
    groupeRank: number;
    groupeYearOfCreation: string | null;
    groupeWebSite: string | null;
    groupeImg: string | "";
    groupePresidentFullName: string;
    groupeQualitySexLabel: string;
    groupeSeatsSharePercent: number;
};

type GroupeMembersDTO = {
    deputyFirstName: string;
    deputyLastName: string;
    since: Date;
    circonscription: string;
    age: number;
};

interface GroupeAgeRowDTO {
    groupeCode: string;
    groupeLabel: string;
    /** Arrondi à 1 décimale */
    averageAge: number;
}
interface GroupesAgeDTO {
    /** Trié par averageAge croissant */
    groupes: GroupeAgeRowDTO[];
    plusJeune: GroupeAgeRowDTO | null;
    plusAge: GroupeAgeRowDTO | null;
}

/**
 * Un thème du score d'un groupe, lu de deux façons : le score médian de ses
 * députés, et le classement du groupe parmi les groupes de la législature.
 */
interface GroupeScoreComposanteDTO {
    id: string;
    label: string;
    /** Ce que le thème mesure, en une phrase. */
    description: string;
    /** Poids dans le score global, en % (la somme des poids vaut 100). */
    poids: number;
    /** Médiane des scores (sur 100) de ses députés sur ce thème ; null = pas de donnée. */
    score: number | null;
    /** Rang du groupe parmi les groupes de la législature (1 = le premier). */
    rang: number | null;
    /** Nombre de groupes classés. */
    effectif: number | null;
    /** Valeur brute du groupe, rapportée à son effectif, dans l'unité `unite`. */
    valeur: number | null;
    unite: ScoreUnite;
}
/**
 * Score d'un groupe parlementaire sur 100, pour une législature : la médiane
 * des scores de ses députés, avec son rang parmi les groupes. Une première
 * idée du groupe, pas un jugement.
 */
interface GroupeScoreDTO {
    /** Médiane des scores globaux de ses députés ; null = pas assez de données. */
    score: number | null;
    /** Rang du groupe parmi les groupes de la législature (1 = le premier). */
    rang: number | null;
    /** Nombre de groupes classés. */
    effectif: number | null;
    /** Ses thèmes, du plus lourd au plus léger ; vide sans score sur la législature (ex. non-inscrits). */
    composantes: GroupeScoreComposanteDTO[];
}

interface GroupeFeminisationRowDTO {
    groupeCode: string;
    groupeLabel: string;
    nbHommes: number;
    nbFemmes: number;
    nbTotal: number;
    /** Arrondi à 1 décimale */
    pctFemmes: number;
    /** Femmes ayant rejoint le groupe pendant la législature (hors composition du jour de constitution) */
    femmesArrivees: number;
    /** Femmes ayant quitté le groupe pendant la législature (tous motifs confondus) */
    femmesParties: number;
}
interface GroupesFeminisationDTO {
    /** Trié par pctFemmes décroissant */
    groupes: GroupeFeminisationRowDTO[];
    plusFeminise: GroupeFeminisationRowDTO | null;
    moinsFeminise: GroupeFeminisationRowDTO | null;
    /** null si aucun groupe n'a intégré de femme cette législature */
    plusDeFemmesIntegrees: GroupeFeminisationRowDTO | null;
    /** null si aucun groupe n'a perdu de femme cette législature */
    plusDeFemmesParties: GroupeFeminisationRowDTO | null;
}

interface GroupeProximitePaireDTO {
    groupeACode: string;
    groupeALabel: string;
    groupeBCode: string;
    groupeBLabel: string;
    /** En %, arrondi à 1 décimale */
    tauxProximite: number;
    nbScrutinsCommuns: number;
}
/** Proximité d'un groupe avec le groupe de référence du gouvernement — l'autre membre de la paire, vu depuis ce groupe de référence. */
interface GroupeProximiteGouvernementDTO {
    groupeCode: string;
    groupeLabel: string;
    /** En %, arrondi à 1 décimale */
    tauxProximite: number;
    nbScrutinsCommuns: number;
}
interface GroupesProximiteDTO {
    /** Trié par tauxProximite décroissant */
    paires: GroupeProximitePaireDTO[];
    plusProches: GroupeProximitePaireDTO | null;
    plusEloignes: GroupeProximitePaireDTO | null;
    /** null = pas de groupe de référence connu pour cette législature (voir `groupe-gouvernement-reference.constants.ts`). */
    gouvernementReference: {
        code: string;
        label: string;
    } | null;
    /** Trié par tauxProximite décroissant — vide si `gouvernementReference` est null. */
    proximiteGouvernement: GroupeProximiteGouvernementDTO[];
}

type GroupeStatPariteDTO = {
    items: {
        label: string;
        value: number;
    }[];
};
type GroupeStatEffectifsDTO = {
    items: {
        label: string;
        value: number;
    }[];
};
type GroupeStatCohesionDTO = {
    points: {
        label: string;
        value: number;
    }[];
};
/** Score de cohésion moyen par groupe sur la législature (label = CODE, même convention que `GroupeStatParticipationDTO`) — % converti depuis l'échelle 0-1 de la vue source. */
type GroupeStatCohesionLegislatureDTO = {
    items: {
        label: string;
        value: number;
    }[];
};
/** Évolution mensuelle, TOUS les groupes superposés (scope aggregate) — même forme que `GroupeStatParticipationEvolutionTousDTO`. */
type GroupeStatCohesionEvolutionTousDTO = {
    series: {
        name: string;
        items: {
            label: string;
            value: number;
        }[];
    }[];
};
/** Ancienneté moyenne par groupe, en années (label = CODE, même convention que `GroupeStatParticipationDTO`). */
type GroupeStatCumulMandatsDTO = {
    items: {
        label: string;
        value: number;
    }[];
};
/** Un item "Pour"/"Contre"/"Abstention" par groupe — même forme que le shape `multi-series` de `RawStatData`. */
type GroupeStatPositionsVoteDTO = {
    series: {
        name: string;
        items: {
            label: string;
            value: number;
        }[];
    }[];
};
/** Un item par groupe (label = code du groupe, value = taux d'expression en %). */
type GroupeStatExpressionVotesDTO = {
    items: {
        label: string;
        value: number;
    }[];
};
/** Un item par groupe (label = code du groupe, value = taux de participation en %). */
type GroupeStatParticipationDTO = {
    items: {
        label: string;
        value: number;
    }[];
};
/** Évolution mensuelle, pour UN groupe précis (scope entity) — même forme que `GroupeStatCohesionDTO`. */
type GroupeStatParticipationEvolutionDTO = {
    points: {
        label: string;
        value: number;
    }[];
};
/** Évolution mensuelle, TOUS les groupes superposés (scope aggregate) — même forme que `GroupeStatPositionsVoteDTO`, une série par groupe. */
type GroupeStatParticipationEvolutionTousDTO = {
    series: {
        name: string;
        items: {
            label: string;
            value: number;
        }[];
    }[];
};
/** Liste "brute" de groupes sélectionnables pour une législature (NI + groupes à 0 membre courant inclus). */
type GroupeListDTO = {
    code: string;
    label: string;
}[];

/** Bilan des votes d'un groupe sur une législature : nombre de votes par position et scrutins participés. */
type GroupeVotesBilanDTO = {
    groupeCode: string;
    groupeLabel: string;
    /** Scrutins tenus pendant que le groupe existait. */
    nbScrutins: number;
    /** Dont scrutins où au moins un membre a voté pour, contre ou abstention. */
    nbScrutinsParticipes: number;
    pour: number;
    contre: number;
    abstention: number;
    /** Non-votants statutaires : ne pouvaient pas voter, ce ne sont pas des absents. */
    nonVotant: number;
    absent: number;
};

type LegislatureDTO = {
    id: number;
    number: number;
    startDate: string | null;
    endDate: string | null;
};

type MotifEntree = "gouvernement" | "retour-gouvernement" | "partielle" | "demission" | "deces" | "mission" | "autre";

/** Chiffres clés d'une législature. */
type LegislatureChiffresDTO = {
    legislature: number;
    debut: string;
    fin: string | null;
    /** Durée en jours, jusqu'à aujourd'hui pour la législature en cours. */
    dureeJours: number;
    scrutins: number;
    deputesAyantSiege: number;
    gouvernements: number;
    /** Députés entrés en cours de législature (remplacements, élections partielles…). */
    entreesEnCours: number;
    /** Entrées en cours de législature regroupées par motif, du plus fréquent au moins fréquent. */
    entreesParMotif: {
        motif: MotifEntree;
        libelle: string;
        nombre: number;
    }[];
};

/** Crédit d'un portrait tiers (référentiel), à afficher avec la photo. */
type PhotoCreditDTO = {
    auteur: string;
    licence: string;
    licenceUrl: string | null;
};
/** Une personne et sa fonction ; `href` : sa fiche député, quand elle existe. */
type PersonneFonctionDTO = {
    uid: string;
    nom: string;
    fonction: string;
    href: string | null;
    photoUrl: string | null;
    /** Null pour une photo de député (pas de crédit à afficher). */
    photoCredit: PhotoCreditDTO | null;
    /** Groupe politique de la personne (députés et anciens députés), à la date utile. */
    groupe: {
        code: string;
        libelle: string;
    } | null;
};
type MembreGouvernementDTO = PersonneFonctionDTO & {
    /** Date de départ, si la personne a quitté le gouvernement avant sa fin. */
    jusqua: string | null;
};
type RangGouvernementDTO = {
    rang: string;
    libelle: string;
    membres: MembreGouvernementDTO[];
};
type GouvernementDTO = {
    id: string;
    libelle: string;
    premierMinistre: PersonneFonctionDTO;
    debut: string;
    fin: string | null;
    rangs: RangGouvernementDTO[];
};
type FonctionAssembleeDTO = PersonneFonctionDTO & {
    /** Date de départ, si la personne a quitté la fonction avant la fin de la session. */
    jusqua: string | null;
};
type PresidentGroupeDTO = FonctionAssembleeDTO & {
    groupeCode: string | null;
    groupeLibelle: string | null;
};
type PresidentCommissionDTO = FonctionAssembleeDTO & {
    commission: string;
};
type AssembleeOrganisationDTO = {
    /** Le plus récent de la session, s'il y en a eu plusieurs. */
    president: FonctionAssembleeDTO | null;
    vicePresidents: FonctionAssembleeDTO[];
    questeurs: FonctionAssembleeDTO[];
    secretaires: FonctionAssembleeDTO[];
    presidentsGroupe: PresidentGroupeDTO[];
    presidentsCommission: PresidentCommissionDTO[];
};
/** Une session de l'Assemblée (octobre → septembre) et ceux qui y ont exercé une fonction. */
type SessionAssembleeDTO = AssembleeOrganisationDTO & {
    id: string;
    libelle: string;
    debut: string;
    fin: string | null;
};
/**
 * Organisation institutionnelle d'une législature : exécutif (Présidence,
 * gouvernements successifs) et Assemblée (Bureau, présidences de groupe et de
 * commission, par session). Présidence de la République : celle en place à la
 * date de référence (fin de la législature, ou aujourd'hui).
 */
type LegislatureOrganisationDTO = {
    legislature: number;
    dateReference: string;
    presidence: {
        president: string;
        mandat: string;
        depuis: string;
        photoUrl: string | null;
        photoCredit: PhotoCreditDTO | null;
    } | null;
    gouvernements: GouvernementDTO[];
    /** Sessions de l'Assemblée, de la plus récente à la plus ancienne. */
    sessions: SessionAssembleeDTO[];
    /**
     * Définitions des fonctions, par clé (`assemblee-questeur`, `ministre-delegue`…).
     * Vide si le référentiel n'a pas pu être lu : la page s'affiche sans elles.
     */
    definitions: Record<string, FonctionDefinitionDTO>;
};
/** Définition courte d'une fonction institutionnelle, et son texte de référence. */
type FonctionDefinitionDTO = {
    libelle: string;
    definition: string;
    source: string | null;
};

type LegislaturePariteMensuelleDTO = {
    /** Vrai pour une législature terminée : le dernier point est celui de sa fin, pas d'aujourd'hui. */
    isOver: boolean;
    /** Part moyenne des femmes sur la législature, en %, chaque député au prorata du temps passé. */
    averagePercent: number;
    /** Part des femmes (%) au premier jour, à chaque 1er du mois et au dernier jour. */
    points: {
        date: string;
        percent: number;
    }[];
};

/** Une période sur la frise (dates AAAA-MM-JJ ; fin null = en cours). */
type FrisePeriodeDTO = {
    id: string;
    libelle: string;
    detail: string | null;
    debut: string;
    fin: string | null;
    href: string | null;
};
type FriseCouloirId = "presidence" | "legislatures" | "gouvernements" | "assemblee";
type FriseCouloirDTO = {
    id: FriseCouloirId;
    libelle: string;
    periodes: FrisePeriodeDTO[];
};
type FriseEvenementDTO = {
    date: string;
    libelle: string;
};
/** Une législature couverte par Députédex (dates AAAA-MM-JJ ; fin null = en cours). */
type FriseLegislatureDTO = {
    numero: number;
    debut: string;
    fin: string | null;
    /** Close par une dissolution (référentiel des événements institutionnels). */
    finParDissolution: boolean;
};
/** Frise chronologique des législatures couvertes et des institutions en place. */
type LegislaturesFriseDTO = {
    debut: string;
    /** Fin de l'axe : aujourd'hui. */
    fin: string;
    /** Législatures couvertes, de la plus récente à la plus ancienne. */
    legislatures: FriseLegislatureDTO[];
    couloirs: FriseCouloirDTO[];
    evenements: FriseEvenementDTO[];
};

/** Présidence de l'Assemblée nationale d'une législature : en cours, ou la dernière si la législature est close. */
type PresidenceAssembleeDTO = {
    /** Identifiant du député (fiche `/deputes/<uid>`, carte de l'hémicycle). */
    uid: string;
    nom: string;
    depuis: string;
    /** Fin du mandat ; null s'il est en cours. */
    jusqua: string | null;
};

/** Indicateurs d'un député sur une législature (coloration des sièges de l'hémicycle). null = pas de valeur. */
interface DeputeIndicateursDTO {
    uid: string;
    /** Jours attendus : un taux sur peu de jours est peu fiable (signalé dans l'info-bulle). */
    joursAttendus: number | null;
    tauxPresence: number | null;
    tauxPresenceSeance: number | null;
    tauxPresenceCommission: number | null;
    tauxParticipationScrutins: number | null;
}

interface QuestionsTotalDTO {
    questions: number;
    /** Questions au Gouvernement. */
    qg: number;
    /** Questions orales sans débat. */
    qosd: number;
    /** Questions écrites. */
    qe: number;
    /** Députés auteurs d'au moins une question. */
    auteurs: number;
}
/** Questions posées par les députés d'un groupe, et réponses du Gouvernement. */
interface QuestionsGroupeDTO {
    groupeCode: string;
    auteurs: number;
    questions: number;
    qg: number;
    qosd: number;
    qe: number;
    /** Questions avec une réponse publiée. */
    reponses: number;
    reponsesEcrites: number;
    /** Part des questions écrites répondues, en % ; null sans question écrite. */
    tauxReponseEcrites: number | null;
    motsQuestionsEcrites: number;
    motsReponsesEcrites: number;
}
interface QuestionsThemeDTO {
    theme: string;
    questions: number;
    rang: number;
}
interface QuestionsDeputeDTO {
    uid: string;
    prenom: string | null;
    nom: string | null;
    groupeCode: string | null;
    questions: number;
    /** Questions avec une réponse publiée. */
    reponses: number;
    /** Par mois de mandat actif : la mesure du classement. */
    questionsParMois: number;
}
interface QuestionsDTO {
    legislature: number;
    /** null : aucune question connue pour la législature. */
    total: QuestionsTotalDTO | null;
    /** Tous les thèmes, du plus interrogé au moins interrogé. */
    themes: QuestionsThemeDTO[];
    /** Du groupe qui pose le plus de questions à celui qui en pose le moins. */
    groupes: QuestionsGroupeDTO[];
    /** Députés classés, de celui qui en pose le plus à celui qui en pose le moins. */
    deputes: QuestionsDeputeDTO[];
}
interface DeputeQuestionsDTO {
    questions: number;
    qg: number;
    qosd: number;
    qe: number;
    /** Tous les thèmes du député, du plus interrogé au moins interrogé. */
    themes: QuestionsThemeDTO[];
    /** Par mois de mandat actif ; null : mandat trop court ou présidence de l'Assemblée. */
    questionsParMois: number | null;
}

declare const TYPES_QUESTION: readonly ["QE", "QG", "QOSD"];
type TypeQuestion = (typeof TYPES_QUESTION)[number];

interface QuestionItemDTO {
    uid: string;
    type: TypeQuestion;
    numero: number | null;
    /** AAAA-MM-JJ : dépôt de la question, à défaut réponse. */
    date: string | null;
    rubrique: string | null;
    sujet: string | null;
    ministere: string | null;
    auteurUid: string | null;
    auteur: string | null;
    auteurPhoto: string | null;
    groupeCode: string | null;
    dateReponse: string | null;
    repondue: boolean;
}
interface ThemeQuestionsDTO {
    theme: string;
    questions: number;
}
interface QuestionDTO extends QuestionItemDTO {
    echange: ParoleDTO[];
}

interface QuestionsReponsesDTO {
    /** Date à laquelle les attentes sont mesurées (AAAA-MM-JJ). */
    dateReference: string;
    ecrites: number;
    repondues: number;
    enAttente: number;
    closes: number;
    enAttente2Mois: number;
    delaiMedianJours: number | null;
    delais: {
        unMois: number;
        deuxMois: number;
        quatreMois: number;
        sixMois: number;
        douzeMois: number;
        plus: number;
    };
}
interface QuestionsMinistereDTO {
    ministere: string;
    questions: number;
    repondues: number;
    /** En pourcentage. */
    tauxReponse: number;
    delaiMedianJours: number | null;
    premiereQuestion: string | null;
    derniereQuestion: string | null;
}
interface QuestionsSuiviDTO {
    legislature: number;
    reponses: QuestionsReponsesDTO | null;
    ministeres: QuestionsMinistereDTO[];
}

/**
 * Retenue sur l'indemnité de fonction pour participation insuffisante aux
 * scrutins publics solennels d'une session (Règlement de l'AN, art. 159) :
 * un tiers sous 2/3 de participation, deux tiers sous la moitié.
 */
type PalierRetenue = "aucune" | "tiers" | "deux_tiers";
/**
 * Position d'un député sur une session par rapport au seuil des 2/3 :
 * `retenue` en dessous ; `juste` de 0 à `MARGE_JUSTE_AU_DESSUS` votes
 * au-dessus (pile au seuil compris) ; `confortable` au-delà.
 */
type ZoneSeuil = "retenue" | "juste" | "confortable";

/** Un député sur une session terminée, placé par rapport au seuil des 2/3. */
type DeputeParticipationSessionDTO = {
    uid: string;
    nom: string;
    groupeCode: string | null;
    session: string;
    votes: number;
    participations: number;
    /** Participations ÷ votes, en %. */
    taux: number;
    /** Votes d'écart au nombre qui évite la retenue (négatif : retenue). */
    ecart: number;
    zone: ZoneSeuil;
};
/** Montants d'un mois complet de mandat (au dernier jour de mandat), bruts, en euros. */
type RemunerationMensuelleDTO = {
    indemniteBase: number;
    indemniteResidence: number;
    indemniteFonction: number;
    /** Base + résidence + fonction. */
    indemniteParlementaire: number;
    indemnitesSpeciales: number;
    retenue: number;
    brut: number;
};
type DeputeRemunerationSessionDTO = {
    session: string;
    enCours: boolean;
    scrutinsSolennels: number;
    nonVotesStatutaires: number;
    participations: number;
    tauxParticipation: number | null;
    palier: PalierRetenue;
    retenue: number;
};
/** Rémunération brute ESTIMÉE d'un député sur une législature. */
type DeputeRemunerationDTO = {
    legislature: number;
    enMandat: boolean;
    premierJour: string;
    dernierJour: string;
    moisMandat: number;
    /** Un mois complet au dernier jour de mandat. */
    mensuel: RemunerationMensuelleDTO;
    /** `mensuel.brut` × 12. */
    brutAnnuel: number;
    brutMensuelMoyen: number;
    brutAnnuelMoyen: number;
    cumul: {
        indemniteParlementaire: number;
        indemnitesSpeciales: number;
        retenues: number;
        brut: number;
    };
    fonctionsActuelles: string[];
    fonctionsExercees: string[];
    sessionsAvecRetenue: number;
    mois: {
        mois: string;
        joursMandat: number;
        joursMois: number;
        indemnitesSpeciales: number;
        retenue: number;
        brut: number;
    }[];
    sessions: DeputeRemunerationSessionDTO[];
};
/** Un député dans un classement ou sur l'hémicycle. */
type DeputeRemunerationLigneDTO = {
    uid: string;
    nom: string;
    groupeCode: string | null;
    brutMensuelMoyen: number;
    brutMensuel: number;
    retenuesTotal: number;
    indemnitesSpecialesMensuelles: number;
    /**
     * Écart mensuel moyen à l'indemnité parlementaire : indemnités spéciales −
     * retenues, par mois de mandat. > 0 : fonction rémunérée ; 0 : indemnité
     * complète ; < 0 : retenues. Indépendant des revalorisations du barème.
     */
    ecartMensuelMoyen: number;
    fonctions: string[];
    enMandat: boolean;
};
type GroupeRemunerationDTO = {
    groupeCode: string;
    groupeLabel: string;
    nbDeputes: number;
    brutMensuelMoyen: number;
    indemnitesSpecialesMensuellesMoyennes: number;
    retenueMensuelleMoyenne: number;
    nbDeputesAvecRetenue: number;
    brutTotal: number;
    retenuesTotal: number;
};
type AssembleeRemunerationSessionDTO = {
    session: string;
    enCours: boolean;
    scrutinsSolennels: number;
    nbDeputes: number;
    nbDeputesRetenueTiers: number;
    nbDeputesRetenueDeuxTiers: number;
    tauxParticipationMoyen: number | null;
    retenuesTotal: number;
};
type AssembleeRemunerationDTO = {
    legislature: number;
    nbDeputes: number;
    brutTotal: number;
    indemnitesSpecialesTotal: number;
    retenuesTotal: number;
    brutMensuelMoyen: number;
    retenueMensuelleMoyenne: number;
    brutMensuelMin: number;
    brutMensuelMedian: number;
    brutMensuelMax: number;
    nbDeputesAvecRetenue: number;
    nbDeputesAvecFonction: number;
    sessions: AssembleeRemunerationSessionDTO[];
    /**
     * Répartition des députés × sessions terminées (au moins 10 votes solennels)
     * selon l'écart, en votes, au nombre qui évite la retenue : 0 = pile au
     * seuil, < 0 = retenue ; -6 et +6 regroupent « ou moins » / « ou plus ».
     */
    repartitionSeuil: {
        ecart: number;
        nbCas: number;
        part: number;
    }[];
};
/** Un député sur une session terminée : participation et palier aux votes solennels (réel) et à tous les scrutins (simulé). */
type DeputeSimulationSessionDTO = {
    uid: string;
    nom: string;
    groupeCode: string | null;
    session: string;
    votesSolennels: number;
    participationsSolennels: number;
    /** En %. */
    tauxSolennels: number;
    votes: number;
    participations: number;
    /** Participation à tous les scrutins publics, en %. */
    taux: number;
    palier: PalierRetenue;
    palierSimule: PalierRetenue;
};
/** Une règle (réelle ou simulée) sur la législature. */
type RetenuesRegleDTO = {
    /** Cas (député × session) sous les 2/3, et part des cas en %. */
    nbCasRetenue: number;
    partRetenue: number;
    /** Dont sous la moitié (retenue de deux tiers). */
    nbCasRetenueDeuxTiers: number;
    partRetenueDeuxTiers: number;
    tauxMoyen: number | null;
    nbDeputesAvecRetenue: number;
    retenuesTotal: number;
};
/**
 * SIMULATION : la retenue de l'art. 159 appliquée à tous les scrutins publics
 * (ordinaires et solennels) au lieu des seuls scrutins solennels.
 */
type RemunerationSimulationDTO = {
    legislature: number;
    /** Cas (député × session terminée, au moins 10 votes solennels). */
    nbCas: number;
    reel: RetenuesRegleDTO;
    simule: RetenuesRegleDTO;
    /** Sessions des points, dans l'ordre chronologique. */
    sessions: string[];
    points: DeputeSimulationSessionDTO[];
};

/** Vote nominatif d'un député sur un scrutin. */
type ScrutinDeputeVoteDTO = {
    deputeUid: string;
    /** "Prénom Nom" */
    nomComplet: string;
    /** Nom de famille, pour le tri */
    nom: string;
    groupeCode: string | null;
    groupeLabel: string | null;
    /** Position brute ("pour", "contre", "abstention", "non_votant") */
    position: string;
    positionLabel: string;
    groupePosition: string | null;
    groupePositionLabel: string | null;
    /** Position exprimée différente de la position majoritaire de son groupe */
    isRebelle: boolean;
    /** Vote exprimé par délégation */
    parDelegation: boolean;
};

/** Scrutin : identité, résultat et totaux (voir GLOSSARY.md, « Résultat d'un scrutin »). */
type ScrutinDetailDTO = {
    uid: string;
    numero: string | null;
    legislature: number;
    titre: string | null;
    /** Date ISO (jour seul, minuit UTC) */
    date: string | null;
    type: {
        /** "SPO" (ordinaire), "SPS" (solennel), "MOC" (motion de censure) */
        code: string | null;
        libelle: string | null;
    };
    typeMajorite: string | null;
    resultat: {
        isAdopte: boolean;
        /** "Adopté" / "Rejeté" */
        libelle: string | null;
    };
    totaux: {
        votants: number | null;
        exprimes: number | null;
        requis: number | null;
        pour: number | null;
        contre: number | null;
        abstentions: number | null;
        nonVotants: number | null;
    };
    lienAN: string | null;
    /** Amendement mis aux voix, quand le scrutin porte sur un seul et qu'on l'a retrouvé. */
    amendementUid: string | null;
    /** Dossier législatif du texte voté. */
    dossier: {
        uid: string;
        titre: string;
    } | null;
};

/** Décompte d'un groupe sur un scrutin et sa position majoritaire. */
type ScrutinGroupeVoteDTO = {
    groupeCode: string;
    groupeLabel: string;
    nombreMembres: number | null;
    pour: number;
    contre: number;
    abstentions: number;
    nonVotants: number;
    /** Position brute ("pour", "contre", "abstention"), null si le groupe n'en a pas */
    positionMajoritaire: string | null;
    /** « Aucun vote » ou « Partagé » sans position */
    positionMajoritaireLabel: string;
};

/** Position affichée sur un siège : une position de vote, ou "absent" (n'a pas pris part au vote). */
type ScrutinSiegePosition = "pour" | "contre" | "abstention" | "non_votant" | "absent";
/** Siège de l'hémicycle lors d'un scrutin. */
type ScrutinSiegeDTO = {
    /** Numéro de siège AN (1 → 650) ; à défaut, une place parmi celles du groupe */
    place: number;
    deputeUid: string;
    nomComplet: string;
    /** Code du groupe ; son libellé est dans `ScrutinHemicycleDTO.groupes` (non répété sur chaque siège) */
    groupeCode: string | null;
    position: ScrutinSiegePosition;
    positionLabel: string;
    /** Photo du député (chemin public), null si aucune */
    photoUrl: string | null;
};
/** Hémicycle d'un scrutin : un siège par député en mandat ce jour-là. */
type ScrutinHemicycleDTO = {
    /** Rangés de la gauche vers la droite de la salle (numéro de siège décroissant) */
    sieges: ScrutinSiegeDTO[];
    /** Libellé de chaque groupe présent, par code */
    groupes: Record<string, string>;
    totaux: Record<ScrutinSiegePosition, number>;
};

type ScrutinListItemDTO = {
    uid: string;
    numero: string | null;
    /** Date ISO (jour seul, minuit UTC) */
    date: string | null;
    titre: string | null;
    type: {
        code: string | null;
        libelle: string | null;
    };
    resultat: {
        isAdopte: boolean;
        libelle: string | null;
    };
    objet: {
        code: string;
        libelle: string;
    };
    pour: number | null;
    contre: number | null;
    abstentions: number | null;
};
type ScrutinListPageDTO = {
    items: ScrutinListItemDTO[];
    total: number;
    page: number;
    pageSize: number;
    pageCount: number;
};

/**
 * Le scrutin le plus serré du mois (30 jours qui finissent au dernier scrutin
 * de la législature ; dates AAAA-MM-JJ). `periode` null : aucun scrutin daté ;
 * `scrutin` null : aucun scrutin assez suivi sur la période.
 */
type ScrutinPlusSerreDTO = {
    periode: {
        debut: string;
        fin: string;
    } | null;
    scrutin: ScrutinListItemDTO | null;
    /** Écart en voix entre pour et contre. */
    ecart: number | null;
};

type ScrutinsTotalDTO = {
    total: number;
};

/** Les contenus cherchés, chacun dans son index. */
declare const SEARCH_KINDS: readonly ["questions", "amendments", "speeches", "ballots", "dossiers"];
type SearchKind = (typeof SEARCH_KINDS)[number];

type VotePosition$1 = "for" | "against" | "abstention";

interface TextSegmentDTO {
    text: string;
    match: boolean;
}
interface SearchHitDTO {
    id: string;
    kind: SearchKind;
    title: TextSegmentDTO[];
    excerpt: TextSegmentDTO[];
    /** Type, résultat ou sort, prêt à afficher. */
    badge: string | null;
    author: string | null;
    groupCode: string | null;
    legislature: number | null;
    /** `AAAA-MM-JJ`. */
    date: string | null;
    /** Précisions propres au contenu : réponse, nombre de dépôts, voix. */
    details: string[];
    /** Scrutins seulement. */
    votes: {
        for: number;
        against: number;
    } | null;
    /** « A voté pour » : le vote du député cherché, puis celui du second. */
    positions: {
        value: VotePosition$1;
        label: string;
    }[];
    /** Couleur du résultat d'un scrutin. */
    tone: "success" | "danger" | null;
    url: string | null;
}

/** Les choix des filtres « groupe » et « député ». */
interface SearchOptionsDTO {
    groups: {
        id: string;
        label: string;
        codes: string[];
    }[];
    deputies: {
        uid: string;
        name: string;
        groupCodes: string[];
    }[];
}

type PaginatedResult<T> = {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    pageCount: number;
};

/**
 * Position d'un vote (voir GLOSSARY.md), telle qu'elle est stockée en base
 * (`votes_deputes.position`, `mv_scrutins_groupes_positions`).
 */
type VotePosition = "pour" | "contre" | "abstention" | "non_votant";

/** Des graphiques du site à montrer dans les résultats. */
interface PersonDTO {
    uid: string;
    name: string;
    group: string | null;
    departments: string;
}
interface ChartRequestDTO {
    scope: "deputy" | "group" | "assembly";
    /** Uid du député, code du groupe ou thème des chiffres clés. */
    id: string;
    name: string;
    /** Sections à afficher ; vide pour un thème : ses premières. */
    sections: string[];
    /** Un seul bloc de la section ; absent : la section entière. */
    block?: string;
}
/** Ce qui a été compris de la phrase, pour le dire au visiteur. */
interface InterpretationDTO {
    groups: {
        id: string;
        label: string;
    }[];
    deputy: {
        uid: string;
        name: string;
    } | null;
    /** Auteurs, dates, type de question, réponse, ordre : tels qu'appliqués. */
    labels: string[];
    /** Les mots restants, cherchés dans les textes. */
    text: string;
    /** Ce que la phrase demande et que la recherche ne couvre pas (« les votes »). */
    notices: string[];
    /** Les pages du site qui répondent. */
    destinations: {
        label: string;
        href: string;
    }[];
    charts: ChartRequestDTO[];
    /** La réponse en une phrase, quand la question porte sur un fait. */
    answer: string | null;
    /** Les députés demandés par « liste des députés… » ; vide sinon. */
    people: PersonDTO[];
    /** Législature des graphiques ; `null` : celle choisie sur le site. */
    legislature: number | null;
}
interface DeputyCountDTO {
    uid: string;
    name: string;
    group: string | null;
    /** Nombre de résultats dont il est l'auteur. */
    count: number;
}
interface BreakdownDTO {
    title: string;
    rows: {
        label: string;
        count: number;
    }[];
}
/** Des députés classés sur un taux, en réponse à « qui est le plus… ». */
interface RankingDTO {
    title: string;
    /** « d'absence », « de participation »… */
    unit: string;
    rows: {
        uid: string;
        name: string;
        group: string | null;
        rate: number;
    }[];
}
interface VoterGroupDTO {
    /** Groupe du député le jour du vote ; `null` : non renseigné. */
    code: string | null;
    label: string;
    deputies: {
        uid: string;
        name: string;
    }[];
}
/** Qui a voté quoi sur un scrutin. Jamais additionné : « contre » change de sens d'un texte à l'autre. */
interface BallotVotersDTO {
    uid: string;
    title: string;
    date: string | null;
    result: string | null;
    /** Motion de censure : seuls les votes pour sont comptés. */
    censure: boolean;
    positions: {
        position: VotePosition;
        total: number;
        groups: VoterGroupDTO[];
    }[];
}
interface SearchResultDTO extends PaginatedResult<SearchHitDTO> {
    /** « qui a voté… » : les premiers scrutins qui répondent, et leur nombre total. */
    voters: {
        ballots: BallotVotersDTO[];
        total: number;
    } | null;
    interpretation: InterpretationDTO | null;
    /** Les auteurs les plus présents, quand la phrase demande « quels députés ». */
    topDeputies: DeputyCountDTO[];
    /** Répartition des résultats : par année, par groupe, par ministère. */
    breakdowns: BreakdownDTO[];
    ranking: RankingDTO | null;
    /** Les seuls députés qui donnent un résultat sur l'onglet ; `null` : pas de choix à offrir. */
    deputyChoices: {
        uid: string;
        name: string;
        count: number;
    }[] | null;
    /** Par contenu : ses premiers résultats sur « Tout », son seul compte quand un contenu est choisi. */
    sections: {
        kind: SearchKind;
        total: number;
        items: SearchHitDTO[];
    }[];
    /** Le dossier auquel la recherche est limitée. */
    dossier: {
        uid: string;
        title: string;
    } | null;
}

export type { ActeurDTO, ActivityCalendarDay, AmendementAuteurDTO, AmendementCreditsDTO, AmendementDetailDTO, AmendementDiscussionDTO, AmendementInstance, AmendementIssueDTO, AmendementLieDTO, AmendementListItemDTO, AmendementListPageDTO, AmendementOptionsDTO, AmendementScrutinDTO, AmendementsDTO, AmendementsDeputeDTO, AmendementsDossierDTO, AmendementsGroupeDTO, AmendementsTotalDTO, AssembleeOrganisationDTO, AssembleeRemunerationDTO, AssembleeRemunerationSessionDTO, BadgeObtentionDTO, BadgeUnit, BallotVotersDTO, BreakdownDTO, CalculSqlDTO, CampParoleDTO, ChartRequestDTO, CosignatureDTO, CreditsDTO, CreditsProgrammeDTO, DebatDTO, DebatDetailDTO, DeputeActivityDTO, DeputeActivityDetailsDTO, DeputeAgeDTO, DeputeAmendementStatsDTO, DeputeBadgeDTO, DeputeBadgeProgressDTO, DeputeClassementLigneDTO, DeputeDossierAmendementDTO, DeputeDossierContributionDTO, DeputeIdentityDTO, DeputeIndicateursDTO, DeputeListItemDTO, DeputeMandatDTO, DeputeParticipationSessionDTO, DeputeQuestionsDTO, DeputeRapporteurDTO, DeputeRecentVoteDTO, DeputeRemunerationDTO, DeputeRemunerationLigneDTO, DeputeRemunerationSessionDTO, DeputeScoreComposanteDTO, DeputeScoreDTO, DeputeSimulationSessionDTO, DeputeTendanceDTO, DeputeTendanceLigneDTO, DeputeVoteStatsDTO, DeputesAgeExtremesDTO, DeputesCardDTO, DeputesClassementDTO, DeputesTendancesDTO, DeputyCountDTO, DossierChambreDTO, DossierDebatDTO, DossierDetailDTO, DossierEtatDTO, DossierEvenementDTO, DossierJalonDTO, DossierListItemDTO, DossierListPageDTO, DossierParticipantDTO, DossierPersonneDTO, DossierScrutinDTO, DossierStatutDTO, DossierTexteDTO, DossierTonDTO, DossierTypeDTO, FonctionAssembleeDTO, FonctionDefinitionDTO, FriseCouloirDTO, FriseCouloirId, FriseEvenementDTO, FriseLegislatureDTO, FrisePeriodeDTO, GouvernementDTO, GroupeActivityDTO, GroupeActivityDetailsDTO, GroupeAgeRowDTO, GroupeBadgeDTO, GroupeBreakdownItem, GroupeCardDTO, GroupeClassementLigneDTO, GroupeCohesionDTO, GroupeComportementDTO, GroupeCompositionDTO, GroupeExtremeAge, GroupeFeminisationRowDTO, GroupeInfosDTO, GroupeListDTO, GroupeMembersDTO, GroupeProximiteGouvernementDTO, GroupeProximitePaireDTO, GroupeRemunerationDTO, GroupeScoreComposanteDTO, GroupeScoreDTO, GroupeStatCohesionDTO, GroupeStatCohesionEvolutionTousDTO, GroupeStatCohesionLegislatureDTO, GroupeStatCumulMandatsDTO, GroupeStatEffectifsDTO, GroupeStatExpressionVotesDTO, GroupeStatPariteDTO, GroupeStatParticipationDTO, GroupeStatParticipationEvolutionDTO, GroupeStatParticipationEvolutionTousDTO, GroupeStatPositionsVoteDTO, GroupeVotesBilanDTO, GroupesAgeDTO, GroupesClassementDTO, GroupesFeminisationDTO, GroupesProximiteDTO, InterpretationDTO, InterventionDebatDTO, IssuesAmendementsDTO, LegislatureChiffresDTO, LegislatureDTO, LegislatureOrganisationDTO, LegislaturePariteMensuelleDTO, LegislaturesFriseDTO, MembreGouvernementDTO, MesuresLegislatureDTO, MesuresMethodologieDTO, MesuresParoleDTO, OrateurDTO, OrateurParoleDTO, ParRole, ParoleDTO, PersonDTO, PersonneFonctionDTO, PhotoCreditDTO, PresidenceAssembleeDTO, PresidentCommissionDTO, PresidentGroupeDTO, PrisesDeParoleDTO, PrisesDeParoleSeanceDTO, QuestionDTO, QuestionItemDTO, QuestionsDTO, QuestionsDeputeDTO, QuestionsGroupeDTO, QuestionsMinistereDTO, QuestionsReponsesDTO, QuestionsSuiviDTO, QuestionsThemeDTO, QuestionsTotalDTO, RangGouvernementDTO, RankingDTO, RemunerationMensuelleDTO, RemunerationSimulationDTO, RetenuesRegleDTO, ScoreBaremeDTO, ScoreBaremeDeputeDTO, ScoreBaremeScenarioDTO, ScoreBaremeThemeDTO, ScoreClassementDTO, ScoreThemeOptionDTO, ScoreUnite, ScrutinDeputeVoteDTO, ScrutinDetailDTO, ScrutinGroupeVoteDTO, ScrutinHemicycleDTO, ScrutinListItemDTO, ScrutinListPageDTO, ScrutinPlusSerreDTO, ScrutinSiegeDTO, ScrutinSiegePosition, ScrutinsTotalDTO, SearchHitDTO, SearchOptionsDTO, SearchResultDTO, SessionAssembleeDTO, TextSegmentDTO, ThemeQuestionsDTO, VoterGroupDTO };
