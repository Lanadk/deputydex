import Link from "next/link";
import {makeRegistryHelper, RegistryEntry} from "@/app/(ui)/_shared/registry/registry.helper";
import {
    AssembleeRemunerationDTO,
    AssembleeRemunerationSessionDTO,
    DeputeRemunerationLigneDTO,
    GroupeRemunerationDTO,
} from "@/app/domains/remuneration/dto/remuneration.dto";
import { euros } from "@/app/(ui)/_shared/statistics/remuneration/remuneration-section.helpers";
import { formatNombreFr } from "@/app/_shared/utils/number";
import { CardConfig } from "@/app/(ui)/component-library/template/sections/block-section/card-config.types";
import { ChartConfig } from "@/app/(ui)/component-library/template/sections/block-section/chart-config.types";
import { TableConfig } from "@/app/(ui)/component-library/template/sections/block-section/table-config.types";
import { EntityChartConfig } from "@/app/(ui)/component-library/template/sections/block-section/entity-chart-config.types";
import { GroupeFeminisationRowDTO } from "@/app/domains/groupes/dto/groupes-feminisation.dto";
import { GroupeAgeRowDTO } from "@/app/domains/groupes/dto/groupes-age.dto";
import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";
import { GroupeProximiteGouvernementDTO, GroupeProximitePaireDTO } from "@/app/domains/groupes/dto/groupes-proximite.dto";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";
import { pct } from "@/app/(ui)/_shared/statistics/presence/presence-section.helpers";
import { GroupeVotesBilanDTO } from "@/app/domains/groupes/dto/groupe-votes-bilan.dto";
import { nombre, scrutinsParticipes } from "@/app/(ui)/_shared/statistics/votes-bilan/votes-bilan.helpers";

/**
 * Registre commun card/chart/table pour TOUTES les pages "Chiffres clés"
 * (`chiffres-cles/themes/<slug>.sections.ts`) — même principe que
 * `groupes/[code]/registry.ts`, mais partagé entre tous les thèmes plutôt que
 * propre à une seule page : les ids de blocks n'ont besoin d'être uniques que
 * dans ce fichier, pas globalement. Un thème qui grossit beaucoup peut migrer
 * vers son propre fichier `themes/<slug>.registry.ts` le jour où ça devient
 * illisible ici — pas la peine avant.
 */

/** Ligne de la table "féminisation des groupes" : le DTO + le rang (déjà calculé côté gatewayFn, le DTO arrive trié) */
export type GroupeFeminisationTableRow = GroupeFeminisationRowDTO & { rank: number };

/** Même principe pour la table "âge des groupes". */
export type GroupeAgeTableRow = GroupeAgeRowDTO & { rank: number };

/** Table "effectifs des groupes" : `GroupeCardDTO` porte déjà tout (code, libellé, effectif) — pas de DTO dédié nécessaire. */
export type GroupeEffectifTableRow = GroupeCardDTO & { rank: number };

/** Table "expression aux scrutins" : construite dans le thème depuis `groupes.expression-votes` (items label=code/value=taux) + `getGroupesCards` pour le libellé complet — pas de DTO domaine dédié. */
export type GroupeExpressionTableRow = { groupeCode: string; groupeLabel: string; tauxExpressionVotes: number; rank: number };

/**
 * Table "cohesion des groupes" : `groupes.cohesion-legislature` (part des
 * votes alignes, en %) et `groupes.cohesion-hix-legislature` (indice de Hix,
 * sur 100), label = CODE (meme convention que positions-de-vote/
 * expression-votes/participation) - construite dans le theme +
 * `getGroupesCards` pour le libelle complet.
 */
export type GroupeCohesionTableRow = { groupeCode: string; groupeLabel: string; tauxAlignement: number; indiceHix: number | null; rank: number };

/**
 * Table "ancienneté moyenne des groupes" : `groupes.cumul-mandats` a label =
 * CODE (même convention que cohesion-legislature) — construite dans le thème
 * + `getGroupesCards` pour le libellé complet.
 */
export type GroupeCumulMandatsTableRow = { groupeCode: string; groupeLabel: string; averageCumulatedYears: number; rank: number };

/**
 * Table "proximité entre groupes" : une ligne par PAIRE de groupes — le DTO +
 * le rang (DTO déjà trié par proximité décroissante) + `groupes` (les deux
 * codes) pour le filtre "Groupe" : un champ tableau matche si l'un OU l'autre
 * côté de la paire correspond (voir `applyFilterBarQueryClient`).
 */
export type GroupeProximitePaireTableRow = GroupeProximitePaireDTO & { rank: number; groupes: string[] };

/** Options du filtre "Groupe" : les groupes présents dans les paires chargées (donc ceux de LA législature affichée), triés par libellé. */
function groupeOptionsFromPaires(rows: GroupeProximitePaireTableRow[]): { value: string; label: string }[] {
    const byCode = new Map<string, string>();
    for (const r of rows) {
        byCode.set(r.groupeACode, r.groupeALabel);
        byCode.set(r.groupeBCode, r.groupeBLabel);
    }
    return Array.from(byCode, ([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label, "fr"));
}

/** Table "proximité avec le groupe de référence du gouvernement" : l'autre groupe de chaque paire impliquant ce groupe de référence. */
export type GroupeProximiteGouvernementTableRow = GroupeProximiteGouvernementDTO & { rank: number };

/**
 * Table "participation & présence aux scrutins" : `groupes.participation`
 * a label = CODE (même convention que positions-de-vote/expression-votes) —
 * construite dans le thème + `getGroupesCards` pour le libellé complet.
 * `tauxAbsence` = 100 - `tauxParticipation` (complément exact, pas une
 * nouvelle donnée : un scrutin éligible est soit voté soit non-votant, il
 * n'y a pas de troisième état) — c'est le volet "présence" du thème
 * "Participation & présence", à ne pas confondre avec `tauxParticipation`
 * qui, lui, mesure l'assiduité.
 */
export type GroupeParticipationTableRow = { groupeCode: string; groupeLabel: string; tauxParticipation: number; tauxAbsence: number; rank: number };

/**
 * Table "comparaison Assemblée / population EN EMPLOI française" (pas
 * "population active", ni la population générale — voir
 * `POPULATION_FRANCAISE_PROFESSION_FAMILLE_PCT_BY_LEGISLATURE`, source Insee
 * enquête Emploi, un millésime par législature) : `pctPopulation` est `null`
 * pour une famille hors du périmètre de cette source (ex: Retraités,
 * structurellement hors population en emploi) ou pas encore renseignée — la
 * cellule affiche alors "Pas de donnée" plutôt qu'un chiffre inventé.
 */
export type ProfessionPopulationTableRow = { famille: string; pctAssemblee: number; nbAssemblee: number; pctPopulation: number | null };

/**
 * Table "présence des groupes" : `groupes.presence` (taux) et
 * `groupes.presence-jours-par-mois` (volume), label = CODE, joints dans le
 * thème + `getGroupesCards` pour le libellé complet.
 */
export type GroupePresenceTableRow = {
    groupeCode: string;
    groupeLabel: string;
    tauxPresence: number;
    /** Composantes (`groupes.presence-composantes`) — null si le groupe n'a pas de jour attendu pour cette composante. */
    tauxSeance: number | null;
    tauxCommission: number | null;
    tauxScrutins: number | null;
    joursParMois: number | null;
    rank: number;
};

/** Tables de la rémunération estimée : DTO (déjà triés par le use-case) + rang. */
export type GroupeRemunerationTableRow = GroupeRemunerationDTO & { rank: number };
export type DeputeRemunerationTableRow = DeputeRemunerationLigneDTO & { rank: number };
/** Une classe de la répartition autour du seuil des 2/3 + son libellé (« ≤ −6 », « 0 (pile) »…). */
export type SeuilTableRow = AssembleeRemunerationDTO["repartitionSeuil"][number] & { libelle: string };

/** Table "bilan des votes des groupes" : le DTO tel quel (`getGroupesVotesBilan`, déjà rangé de la gauche vers la droite). */
export type GroupeVotesBilanTableRow = GroupeVotesBilanDTO;

const KEY_FIGURES_CARDS = {
    "kpi-femmes-part-actuelle": { displayType: "kpi-card" },
    "card-groupes-feminisation-extremes": { displayType: "group-card-pair" },
    "card-groupes-age-extremes": { displayType: "group-card-pair" },
    "card-deputes-age-extremes": { displayType: "depute-card-pair" },
    "card-groupes-effectifs-extremes": { displayType: "group-card-pair" },
    "kpi-scrutins-total-legislature": { displayType: "kpi-card" },
    "kpi-votes-total-legislature": { displayType: "kpi-card" },
    "card-groupes-expression-extremes": { displayType: "group-card-pair" },
    "kpi-categorie-socio-pro-dominante": { displayType: "kpi-card" },
    "kpi-categorie-agriculteurs": { displayType: "kpi-card" },
    "kpi-categorie-ouvriers": { displayType: "kpi-card" },
    "kpi-categorie-cadres": { displayType: "kpi-card" },
    "kpi-categorie-fonctionnaires": { displayType: "kpi-card" },
    "card-groupes-participation-extremes": { displayType: "group-card-pair" },
    "card-groupes-cohesion-extremes": { displayType: "group-card-pair" },
    "card-groupes-cumul-mandats-extremes": { displayType: "group-card-pair" },
    "card-groupes-proximite-plus-proches": { displayType: "group-card-pair" },
    "card-groupes-proximite-plus-eloignes": { displayType: "group-card-pair" },
    "kpi-presence-taux": { displayType: "kpi-card" },
    "kpi-presence-seance": { displayType: "kpi-card" },
    "kpi-presence-commission": { displayType: "kpi-card" },
    "kpi-presence-jours-par-mois": { displayType: "kpi-card" },
    "card-groupes-presence-extremes": { displayType: "group-card-pair" },
    "kpi-remuneration-moyenne": { displayType: "kpi-card" },
    "kpi-remuneration-mediane": { displayType: "kpi-card" },
    "kpi-remuneration-max": { displayType: "kpi-card" },
    "kpi-remuneration-min": { displayType: "kpi-card" },
    "kpi-remuneration-fonctions": { displayType: "kpi-card" },
    "kpi-remuneration-avec-retenue": { displayType: "kpi-card" },
    "kpi-remuneration-retenue-moyenne": { displayType: "kpi-card" },
    "kpi-remuneration-total": { displayType: "kpi-card" },
    "kpi-seuil-pile": { displayType: "kpi-card" },
    "kpi-seuil-limite": { displayType: "kpi-card" },
    "kpi-seuil-dessous": { displayType: "kpi-card" },
    "kpi-seuil-marge": { displayType: "kpi-card" },
    "kpi-simulation-cas": { displayType: "kpi-card" },
    "kpi-simulation-deux-tiers": { displayType: "kpi-card" },
    "kpi-simulation-deputes": { displayType: "kpi-card" },
    "kpi-simulation-montant": { displayType: "kpi-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const KEY_FIGURES_CHARTS = {
    "chart-femmes-repartition-actuelle": {
        title: "Répartition actuelle à l'Assemblée",
        theme: "parity",
        displayType: "donut",
    },
    "chart-femmes-evolution-legislatures": {
        title: "Évolution depuis les débuts de la législature",
        theme: "parity",
        displayType: "line",
    },
    "chart-positions-vote-groupes": {
        title: "Répartition pour / contre / abstention par groupe (en %)",
        theme: "vote-positions",
        displayType: "stacked-bar",
    },
    "chart-bilan-votes-groupes": {
        title: "Bilan des votes par groupe (en nombre de votes)",
        subtitle: "Pour, contre, abstention, non-votant et absent, empilés",
        theme: "vote-positions",
        displayType: "bar-multi",
    },
    "chart-bilan-votes-exprimes-groupes": {
        title: "Votes exprimés et non-votants par groupe (en nombre)",
        subtitle: "Sans les absents, qui écrasent l'échelle",
        theme: "vote-positions",
        displayType: "bar-multi",
    },
    "chart-bilan-presents-absents-groupes": {
        title: "Présents et absents par groupe (en nombre)",
        subtitle: "Présents : pour, contre, abstention et non-votant additionnés",
        theme: "vote-positions",
        displayType: "bar-multi",
    },
    "chart-bilan-presents-absents-groupes-pct": {
        title: "Présents et absents par groupe (en %)",
        subtitle: "Part de chaque groupe, comparable quelle que soit sa taille",
        theme: "vote-positions",
        displayType: "bar-multi",
    },
    "chart-categories-socio-pro-repartition": {
        title: "Répartition par catégorie socio-professionnelle",
        theme: "profession",
        displayType: "donut",
    },
    "chart-participation-evolution-assemblee": {
        title: "Évolution du taux de participation aux scrutins",
        subtitle: "Toutes législatures confondues",
        theme: "participation",
        displayType: "line",
    },
    "chart-presence-composantes": {
        title: "Présence, séance, commission, scrutins (en %)",
        theme: "presence",
        displayType: "bar-multi",
    },
    "chart-presence-evolution": {
        title: "Évolution mensuelle du taux de présence",
        theme: "presence",
        displayType: "line",
    },
    "chart-presence-jours-mensuels": {
        title: "Jours de présence d'un·e député·e, en moyenne, par mois",
        subtitle: "Toutes sources : vote, prise de parole, commission",
        theme: "presence",
        displayType: "bar",
    },
    "chart-presence-jour-semaine": {
        title: "Taux de présence selon le jour de la semaine (en %)",
        theme: "presence",
        displayType: "bar-multi",
    },
    "chart-presence-journaliere": {
        title: "Taux de présence, jour par jour (en %)",
        subtitle: "Jours de séance avec au moins un scrutin public",
        theme: "presence",
        displayType: "line-multi",
    },
    "chart-presence-deputes-presents": {
        title: "Nombre de député·es présent·es, jour par jour",
        subtitle: "Vote, prise de parole ou commission — sur 577 sièges",
        theme: "presence",
        displayType: "line",
    },
    "chart-presence-annee-parlementaire": {
        title: "Taux de présence moyen par année parlementaire (en %)",
        subtitle: "Toutes législatures — octobre → septembre, comme les sessions",
        theme: "presence",
        displayType: "line",
    },
    "chart-presence-annee-mandat": {
        title: "Taux de présence moyen par année de mandat (en %)",
        subtitle: "Chaque député depuis sa propre prise de fonction",
        theme: "presence",
        displayType: "bar",
    },
    "chart-presence-annee-civile": {
        title: "Jours de présence par mois, en moyenne, par année civile",
        subtitle: "Toutes législatures — janvier → décembre, une année entamée reste comparable",
        theme: "presence",
        displayType: "line",
    },
    "chart-presence-groupes-composantes": {
        title: "Présence en séance, en commission et aux scrutins, par groupe (en %)",
        theme: "presence",
        displayType: "bar-multi",
    },
    "chart-presence-groupes-annee-parlementaire": {
        title: "Jours de présence par mois et par député·e, par groupe et année parlementaire",
        theme: "presence",
        displayType: "bar-multi",
        variant: "parliament-group",
    },
    "chart-remuneration-groupes": {
        title: "Brut mensuel moyen d'un·e député·e, par groupe (en €)",
        subtitle: "Du groupe le mieux payé au moins bien payé",
        theme: "remuneration",
        displayType: "bar",
        variant: "parliament-group",
    },
    "chart-remuneration-sessions": {
        title: "Député·es avec une retenue, par session",
        subtitle: "Participation aux votes solennels sous les 2/3 (un tiers) ou sous la moitié (deux tiers)",
        theme: "remuneration",
        displayType: "bar-multi",
    },
    "chart-remuneration-seuil": {
        title: "Participation de chaque député aux votes solennels, session par session",
        subtitle: "Un point = un député sur une session terminée ; lignes : seuils de la moitié et des 2/3",
        theme: "remuneration",
        displayType: "scatter",
    },
    "chart-remuneration-simulation-comparaison": {
        title: "Votes solennels ou tous les scrutins : la participation de chaque député",
        subtitle: "Un point = un député sur une session terminée ; couleur = retenue s'il fallait 2/3 de tous les scrutins",
        theme: "remuneration",
        displayType: "scatter",
    },
    "chart-remuneration-simulation-sessions": {
        title: "Participation de chaque député à tous les scrutins, session par session",
        subtitle: "Un point = un député sur une session terminée ; lignes : seuils de la moitié et des 2/3",
        theme: "remuneration",
        displayType: "scatter",
    },
    "chart-proximite-radar": {
        title: "Avec qui vote chaque groupe ?",
        subtitle: "Un axe par groupe : plus la pointe s'approche du bord, plus le groupe choisi vote comme lui (0 % au centre, 100 % au bord). Sur son propre axe, un groupe est à 100 %.",
        theme: "proximite",
        displayType: "radar",
        variant: "parliament-group",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

// `TableConfig<any>[]` : ce registre mélange des tables de row-types
// différents (GroupeFeminisationTableRow, GroupeAgeTableRow, ...) — chaque
// entrée reste vérifiée individuellement via `satisfies TableConfig<X>`
// ci-dessous ; `any` ici évite juste le conflit de variance que provoquerait
// une union `TableConfig<A> | TableConfig<B>` au niveau du tableau partagé.
const KEY_FIGURES_TABLES = {
    "table-feminisation-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeFeminisationTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeFeminisationTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "taux", header: "Taux de féminisation", align: "center", cell: (r: GroupeFeminisationTableRow) => `${r.pctFemmes}%` },
            { id: "nb-femmes", header: "Nombre de femmes", align: "center", cell: (r: GroupeFeminisationTableRow) => r.nbFemmes },
            { id: "effectif", header: "Effectif du groupe", align: "center", cell: (r: GroupeFeminisationTableRow) => r.nbTotal },
        ],
        getRowKey: (r: GroupeFeminisationTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeFeminisationTableRow>>,
    "table-age-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeAgeTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeAgeTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "age-moyen", header: "Âge moyen", align: "center", cell: (r: GroupeAgeTableRow) => `${r.averageAge} ans` },
        ],
        getRowKey: (r: GroupeAgeTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeAgeTableRow>>,
    "table-effectifs-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeEffectifTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeEffectifTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "effectif", header: "Effectif", align: "center", cell: (r: GroupeEffectifTableRow) => r.groupeCountMembers },
        ],
        getRowKey: (r: GroupeEffectifTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeEffectifTableRow>>,
    "table-expression-votes-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeExpressionTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeExpressionTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "taux", header: "Taux d'expression", align: "center", cell: (r: GroupeExpressionTableRow) => `${r.tauxExpressionVotes}%` },
        ],
        getRowKey: (r: GroupeExpressionTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeExpressionTableRow>>,
    "table-bilan-votes-groupes": {
        columns: [
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeVotesBilanTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "scrutins", header: "Scrutins participés", align: "center", cell: (r: GroupeVotesBilanTableRow) => scrutinsParticipes(r) },
            { id: "pour", header: "Pour", align: "center", cell: (r: GroupeVotesBilanTableRow) => nombre(r.pour) },
            { id: "contre", header: "Contre", align: "center", cell: (r: GroupeVotesBilanTableRow) => nombre(r.contre) },
            { id: "abstention", header: "Abstention", align: "center", cell: (r: GroupeVotesBilanTableRow) => nombre(r.abstention) },
            { id: "non-votant", header: "Non-votant", align: "center", cell: (r: GroupeVotesBilanTableRow) => nombre(r.nonVotant) },
            { id: "absent", header: "Absent", align: "center", cell: (r: GroupeVotesBilanTableRow) => nombre(r.absent) },
        ],
        getRowKey: (r: GroupeVotesBilanTableRow) => r.groupeCode,
        filter: {
            sortOptions: [
                { id: "scrutins", label: "Plus de scrutins participés", field: "nbScrutinsParticipes", direction: "desc" },
                { id: "pour", label: "Plus de votes pour", field: "pour", direction: "desc" },
                { id: "contre", label: "Plus de votes contre", field: "contre", direction: "desc" },
                { id: "abstention", label: "Plus d'abstentions", field: "abstention", direction: "desc" },
                { id: "non-votant", label: "Plus de non-votants", field: "nonVotant", direction: "desc" },
                { id: "absent", label: "Plus d'absents", field: "absent", direction: "desc" },
            ],
            filterFields: undefined,
            applyMode: "auto",
        },
    } satisfies RegistryEntry<TableConfig<GroupeVotesBilanTableRow>>,
    "table-participation-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeParticipationTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeParticipationTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "taux", header: "Taux de participation", align: "center", cell: (r: GroupeParticipationTableRow) => `${r.tauxParticipation}%` },
            { id: "absence", header: "Taux d'absence", align: "center", cell: (r: GroupeParticipationTableRow) => `${r.tauxAbsence}%` },
        ],
        getRowKey: (r: GroupeParticipationTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeParticipationTableRow>>,
    "table-cohesion-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeCohesionTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeCohesionTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "taux", header: "Votes alignés", align: "center", cell: (r: GroupeCohesionTableRow) => `${r.tauxAlignement}%` },
            { id: "hix", header: "Indice de Hix (sur 100)", align: "center", cell: (r: GroupeCohesionTableRow) => r.indiceHix ?? "-" },
        ],
        getRowKey: (r: GroupeCohesionTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeCohesionTableRow>>,
    "table-cumul-mandats-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeCumulMandatsTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeCumulMandatsTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "anciennete", header: "Ancienneté moyenne", align: "center", cell: (r: GroupeCumulMandatsTableRow) => `${r.averageCumulatedYears} ans` },
        ],
        getRowKey: (r: GroupeCumulMandatsTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeCumulMandatsTableRow>>,
    "table-proximite-paires": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeProximitePaireTableRow) => r.rank, width: 48 },
            { id: "groupe-a", header: "Groupe", align: "left", cell: (r: GroupeProximitePaireTableRow) => <GroupCell code={r.groupeACode} label={r.groupeALabel} /> },
            { id: "groupe-b", header: "Groupe", align: "left", cell: (r: GroupeProximitePaireTableRow) => <GroupCell code={r.groupeBCode} label={r.groupeBLabel} /> },
            { id: "taux", header: "Votes identiques", align: "center", cell: (r: GroupeProximitePaireTableRow) => `${r.tauxProximite}%` },
            { id: "communs", header: "Scrutins comparés", align: "center", cell: (r: GroupeProximitePaireTableRow) => r.nbScrutinsCommuns },
        ],
        getRowKey: (r: GroupeProximitePaireTableRow) => `${r.groupeACode}-${r.groupeBCode}`,
        // ~10 groupes → ~45 paires : pagination plutôt qu'un mur de lignes.
        pagination: { pageSize: 15 },
        filter: {
            sortOptions: [
                { id: "plus-proches", label: "Plus proches d'abord", field: "tauxProximite", direction: "desc" },
                { id: "plus-eloignes", label: "Plus éloignés d'abord", field: "tauxProximite", direction: "asc" },
            ],
            filterFields: [{ field: "groupes", label: "Groupe", type: "select" }],
            selectOptionsFromRows: { groupes: groupeOptionsFromPaires },
            applyMode: "auto",
        },
    } satisfies RegistryEntry<TableConfig<GroupeProximitePaireTableRow>>,
    "table-proximite-gouvernement": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeProximiteGouvernementTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeProximiteGouvernementTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "taux", header: "Votes identiques", align: "center", cell: (r: GroupeProximiteGouvernementTableRow) => `${r.tauxProximite}%` },
            { id: "communs", header: "Scrutins comparés", align: "center", cell: (r: GroupeProximiteGouvernementTableRow) => r.nbScrutinsCommuns },
        ],
        getRowKey: (r: GroupeProximiteGouvernementTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeProximiteGouvernementTableRow>>,
    "table-categories-socio-pro-population": {
        columns: [
            { id: "famille", header: "Famille socio-professionnelle", align: "left", cell: (r: ProfessionPopulationTableRow) => r.famille },
            { id: "assemblee", header: "% à l'Assemblée", align: "center", cell: (r: ProfessionPopulationTableRow) => `${r.pctAssemblee}% (${r.nbAssemblee})` },
            { id: "population", header: "% population en emploi française", align: "center", cell: (r: ProfessionPopulationTableRow) => (r.pctPopulation != null ? `${r.pctPopulation}%` : "Pas de donnée") },
        ],
        getRowKey: (r: ProfessionPopulationTableRow) => r.famille,
    } satisfies RegistryEntry<TableConfig<ProfessionPopulationTableRow>>,
    "table-presence-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupePresenceTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupePresenceTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "taux", header: "Taux de présence", align: "center", cell: (r: GroupePresenceTableRow) => `${r.tauxPresence}%` },
            { id: "seance", header: "En séance", align: "center", cell: (r: GroupePresenceTableRow) => pct(r.tauxSeance) },
            { id: "commission", header: "En commission", align: "center", cell: (r: GroupePresenceTableRow) => pct(r.tauxCommission) },
            { id: "scrutins", header: "Scrutins", align: "center", cell: (r: GroupePresenceTableRow) => pct(r.tauxScrutins) },
            { id: "jours", header: "Jours de présence / mois", align: "center", cell: (r: GroupePresenceTableRow) => (r.joursParMois != null ? r.joursParMois : "—") },
        ],
        getRowKey: (r: GroupePresenceTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupePresenceTableRow>>,
    "table-remuneration-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeRemunerationTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeRemunerationTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "brut", header: "Brut mensuel moyen", align: "center", cell: (r: GroupeRemunerationTableRow) => euros(r.brutMensuelMoyen) },
            { id: "fonctions", header: "dont fonctions", align: "center", cell: (r: GroupeRemunerationTableRow) => euros(r.indemnitesSpecialesMensuellesMoyennes) },
            { id: "retenue", header: "Retenue moyenne / mois", align: "center", cell: (r: GroupeRemunerationTableRow) => euros(r.retenueMensuelleMoyenne, { centimes: true }) },
            { id: "avec-retenue", header: "Député·es avec retenue", align: "center", cell: (r: GroupeRemunerationTableRow) => `${r.nbDeputesAvecRetenue} sur ${r.nbDeputes}` },
        ],
        getRowKey: (r: GroupeRemunerationTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeRemunerationTableRow>>,
    "table-remuneration-deputes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: DeputeRemunerationTableRow) => r.rank, width: 48 },
            {
                id: "depute",
                header: "Député·e",
                align: "left",
                cell: (r: DeputeRemunerationTableRow) => <Link href={`/deputes/${r.uid}`} className="summary-list-card__link">{r.nom}</Link>,
            },
            { id: "groupe", header: "Groupe", align: "center", cell: (r: DeputeRemunerationTableRow) => r.groupeCode ?? "—" },
            { id: "brut", header: "Brut mensuel moyen", align: "center", cell: (r: DeputeRemunerationTableRow) => euros(r.brutMensuelMoyen) },
            { id: "fonction", header: "Fonction rémunérée", align: "left", cell: (r: DeputeRemunerationTableRow) => (r.fonctions.length > 0 ? r.fonctions.join(", ") : "—") },
            { id: "retenues", header: "Retenues cumulées", align: "center", cell: (r: DeputeRemunerationTableRow) => (r.retenuesTotal > 0 ? `− ${euros(r.retenuesTotal)}` : "—") },
        ],
        getRowKey: (r: DeputeRemunerationTableRow) => r.uid,
        pagination: { pageSize: 20 },
        filter: {
            sortOptions: [
                { id: "plus-payes", label: "Mieux payé·es d'abord", field: "brutMensuelMoyen", direction: "desc" },
                { id: "moins-payes", label: "Moins bien payé·es d'abord", field: "brutMensuelMoyen", direction: "asc" },
                { id: "retenues", label: "Plus de retenues d'abord", field: "retenuesTotal", direction: "desc" },
            ],
            filterFields: [{ field: "groupeCode", label: "Groupe", type: "select" }],
            selectOptionsFromRows: {
                groupeCode: (rows) => Array.from(new Set(rows.map((r) => r.groupeCode).filter((c): c is string => !!c)))
                    .sort((a, b) => a.localeCompare(b, "fr"))
                    .map((c) => ({ value: c, label: c })),
            },
            applyMode: "auto",
        },
    } satisfies RegistryEntry<TableConfig<DeputeRemunerationTableRow>>,
    "table-remuneration-sessions": {
        columns: [
            { id: "session", header: "Session", align: "left", cell: (r: AssembleeRemunerationSessionDTO) => (r.enCours ? `${r.session} (en cours)` : r.session) },
            { id: "scrutins", header: "Votes solennels", align: "center", cell: (r: AssembleeRemunerationSessionDTO) => r.scrutinsSolennels },
            { id: "taux", header: "Participation moyenne", align: "center", cell: (r: AssembleeRemunerationSessionDTO) => pct(r.tauxParticipationMoyen) },
            { id: "tiers", header: "Retenue d'un tiers", align: "center", cell: (r: AssembleeRemunerationSessionDTO) => r.nbDeputesRetenueTiers },
            { id: "deux-tiers", header: "Retenue de deux tiers", align: "center", cell: (r: AssembleeRemunerationSessionDTO) => r.nbDeputesRetenueDeuxTiers },
            { id: "montant", header: "Montant retenu", align: "center", cell: (r: AssembleeRemunerationSessionDTO) => euros(r.retenuesTotal) },
        ],
        getRowKey: (r: AssembleeRemunerationSessionDTO) => r.session,
    } satisfies RegistryEntry<TableConfig<AssembleeRemunerationSessionDTO>>,
    "table-remuneration-seuil": {
        columns: [
            { id: "ecart", header: "Écart au seuil (votes)", align: "center", cell: (r: SeuilTableRow) => r.libelle },
            { id: "retenue", header: "Retenue", align: "center", cell: (r: SeuilTableRow) => (r.ecart < 0 ? "oui" : "non") },
            { id: "cas", header: "Député × session", align: "center", cell: (r: SeuilTableRow) => r.nbCas },
            { id: "part", header: "Part", align: "center", cell: (r: SeuilTableRow) => `${formatNombreFr(r.part, { max: 1 })} %` },
        ],
        getRowKey: (r: SeuilTableRow) => String(r.ecart),
    } satisfies RegistryEntry<TableConfig<SeuilTableRow>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const KEY_FIGURES_ENTITY_CHARTS = {
    "entity-chart-participation-groupe": {
        title: "Évolution de la participation par groupe",
        subtitle: "Cliquez un groupe pour retirer/remettre sa courbe — la liste inclut les Non inscrits et les groupes renommés/dissous en cours de législature (ex: UDR → UDDPLR), chacun avec sa propre période.",
        statDomain: "groupes",
        statSlug: "participation-evolution-groupes",
        displayType: "line-multi",
        variant: "parliament-group",
        entityLabel: "Groupes affichés",
    },
    "entity-chart-cohesion-groupe": {
        title: "Part des votes alignés sur le groupe, mois par mois (en %)",
        subtitle: "Cliquez un groupe pour retirer/remettre sa courbe — la liste inclut les Non inscrits et les groupes renommés/dissous en cours de législature (ex: UDR → UDDPLR), chacun avec sa propre période.",
        statDomain: "groupes",
        statSlug: "cohesion-evolution-groupes",
        displayType: "line-multi",
        variant: "parliament-group",
        entityLabel: "Groupes affichés",
    },
    "entity-chart-presence-groupe": {
        title: "Évolution mensuelle du taux de présence par groupe",
        subtitle: "Cliquez un groupe pour retirer/remettre sa courbe — chaque jour compte pour le groupe du député ce jour-là.",
        statDomain: "groupes",
        statSlug: "presence-evolution-groupes",
        displayType: "line-multi",
        variant: "parliament-group",
        entityLabel: "Groupes affichés",
    },
} satisfies Record<string, RegistryEntry<EntityChartConfig>>;

export const card = makeRegistryHelper(KEY_FIGURES_CARDS, "CardConfig");
export const chart = makeRegistryHelper(KEY_FIGURES_CHARTS, "ChartConfig");
export const table = makeRegistryHelper(KEY_FIGURES_TABLES, "TableConfig");
export const entityChart = makeRegistryHelper(KEY_FIGURES_ENTITY_CHARTS, "EntityChartConfig");
