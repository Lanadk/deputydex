import type { ContentKind } from "@/app/domains/assistant/entities/content.entity";
import type { ToolDefinition } from "@/app/domains/assistant/entities/model-turn.entity";
import type { StatisticEntity } from "@/app/domains/assistant/entities/statistic.entity";
import { CONTENT_KINDS } from "@/app/domains/assistant/references/content-kinds";

const KINDS = Object.keys(CONTENT_KINDS);
const kind = { type: "string", enum: KINDS };

const COUNTED_KINDS = KINDS.filter((name) => Object.keys(CONTENT_KINDS[name as ContentKind].groupings).length);
const groupingsText = COUNTED_KINDS.map((name) => `${name} : ${Object.keys(CONTENT_KINDS[name as ContentKind].groupings).join(", ")}`).join(" ; ");

const voters = { type: "array", items: { type: "string" } };

/** Les filtres communs à la recherche et au comptage. */
const FILTERS = {
    deputes: { type: "array", items: { type: "string" }, description: "Identifiants de députés (PA…)." },
    groupes: { type: "array", items: { type: "string" }, description: "Codes de groupes." },
    pour: { ...voters, description: "scrutins : députés (PA…) ou groupes (codes) qui ont tous voté pour." },
    contre: { ...voters, description: "De même, contre." },
    abstention: { ...voters, description: "De même, abstention." },
    meme_vote: { ...voters, description: "scrutins : députés ou groupes, deux au moins, qui ont tous pris la même position." },
    avec: { type: "object", description: "Restreint à une valeur d'un des critères de « par », telle que « compter » l'écrit. Exemple, amendements : {\"sort\": \"adopted\"}." },
    dossier: { type: "string", description: "Identifiant d'un dossier législatif." },
    legislature: { type: "integer" },
    depuis: { type: "string", description: "AAAA-MM-JJ" },
    jusqu_au: { type: "string", description: "AAAA-MM-JJ" },
};

const CONTENT_TOOLS: ToolDefinition[] = [
    {
        name: "croiser",
        description:
            "Ce que chaque groupe, ou des députés, a dit, proposé, demandé et voté sur un sujet. Cherche en une fois, pour chacun, dans les débats, les amendements, les questions, les scrutins et les textes de loi. " +
            "C'est l'outil de « quelle position », « qui défend », « que pense », « quels arguments ». Sans « groupes » ni « deputes » : tous les groupes de la législature.",
        parameters: {
            type: "object",
            properties: {
                expressions: { type: "array", items: { type: "string" }, description: "3 à 12 expressions exactes et précises, telles que les documents les écrivent, singulier et pluriel. Énergie nucléaire : « réacteurs nucléaires », « centrales nucléaires », « parc nucléaire », « relance du nucléaire », « EPR2 ». Jamais un mot seul à plusieurs sens." },
                sauf: { type: "array", items: { type: "string" }, description: "Expressions de l'autre sens, dont les documents sont écartés. Énergie nucléaire : « dissuasion », « arme nucléaire », « essais nucléaires »." },
                groupes: FILTERS.groupes,
                deputes: FILTERS.deputes,
                legislature: FILTERS.legislature,
                depuis: FILTERS.depuis,
                jusqu_au: FILTERS.jusqu_au,
            },
            required: ["expressions", "legislature"],
        },
    },
    {
        name: "compter",
        description:
            "Compte TOUS les documents d'un contenu, et les range par auteur, groupe, année… du plus fréquent au moins fréquent. " +
            "C'est l'outil de « qui a le plus », « combien de fois », « quel groupe », « quand », sur n'importe quel sujet. " +
            "Plusieurs expressions : un document qui en contient au moins une compte une fois. Sans expression : tous les documents des filtres. " +
            `« par », selon le contenu : ${groupingsText}. Sans « par » : le total seul.`,
        parameters: {
            type: "object",
            properties: {
                contenu: { type: "string", enum: COUNTED_KINDS },
                expressions: { type: "array", items: { type: "string" }, description: "1 à 12 expressions exactes qui cernent le sujet : synonymes, cas précis, singulier et pluriel." },
                par: { type: "string" },
                ...FILTERS,
            },
            required: ["contenu"],
        },
    },
    {
        name: "chercher",
        description:
            "Trouve des documents à lire et à citer : le total, puis 10 extraits, un échantillon. debats : chaque intervention en séance, interruptions comprises. " +
            "amendements, questions (écrites et au Gouvernement), reunions (agenda, commissions), scrutins (titre, résultat, position et voix de chaque groupe), " +
            "dossiers (titres des projets et propositions de loi, pas leur texte), deputes et groupes (pour trouver un identifiant). " +
            "Une expression exacte est comptée : nombre de documents et nombre de fois où elle est dite.",
        parameters: {
            type: "object",
            properties: {
                contenu: kind,
                mots: { type: "string", description: "Les mots du sujet, sans noms de députés ni dates. Ou le nom cherché, pour deputes et groupes." },
                expression: { type: "string", description: "Expression exacte à retrouver mot pour mot." },
                ...FILTERS,
                tri: { type: "string", enum: ["pertinence", "recent", "ancien"] },
                page: { type: "integer", description: "À partir de 1, 10 résultats par page." },
            },
            required: ["contenu"],
        },
    },
    {
        name: "lire",
        description: "Lit un document en entier, par parties s'il est long : reprendre alors avec `a_partir_de`.",
        parameters: {
            type: "object",
            properties: { contenu: kind, id: { type: "string" }, a_partir_de: { type: "integer" } },
            required: ["contenu", "id"],
        },
    },
    {
        name: "suivre",
        description:
            "Suit un lien d'un document. contexte : ce qui est dit juste avant et après une intervention (debats). " +
            "seance : la réunion d'une intervention, son ordre du jour et ses dossiers (debats). " +
            "dossier : le dossier, les scrutins, les amendements et les réunions liés (amendements, scrutins, dossiers). " +
            "votes : qui a voté quoi, par groupe, avec les délégations et les non-votants (scrutins).",
        parameters: {
            type: "object",
            properties: {
                contenu: kind,
                id: { type: "string" },
                lien: { type: "string", enum: ["contexte", "seance", "dossier", "votes"] },
            },
            required: ["contenu", "id", "lien"],
        },
    },
];

/** Une ligne par statistique ; son calcul est rendu avec ses valeurs. */
const describeStatistic = ({ id, title, unit, subject, allLegislatures, themed }: StatisticEntity) =>
    [`${id} : ${title}`, unit && `(${unit})`, subject && "[sujet]", themed && "[theme]", allLegislatures && "[toutes]"].filter(Boolean).join(" ");

const statisticTool = (statistics: StatisticEntity[]): ToolDefinition => ({
    name: "chiffrer",
    description:
        "Lit une statistique déjà calculée par Députédex, avec son unité et son calcul. " +
        "[sujet] : porte sur un seul député (PA…) ou groupe (code), « sujet » est obligatoire. " +
        "[theme] : accepte un thème du score. [toutes] : accepte « toutes » comme législature. " +
        "Un classement va du premier au dernier : les derniers se lisent avec « depuis_la_fin ». Les statistiques :\n" +
        statistics.map(describeStatistic).join("\n"),
    parameters: {
        type: "object",
        properties: {
            statistique: { type: "string", description: "L'identifiant, avant les deux-points." },
            legislature: { type: ["integer", "string"], description: "Son numéro. Obligatoire, sauf pour une statistique [toutes], qui accepte aussi « toutes »." },
            sujet: { type: "string" },
            theme: { type: "string" },
            depuis_la_fin: { type: "boolean", description: "Lignes de la dernière à la première." },
            a_partir_de: { type: "integer", description: "Ligne où reprendre une longue statistique." },
        },
        required: ["statistique"],
    },
});

export const toolDefinitions = (statistics: StatisticEntity[]): ToolDefinition[] => [...CONTENT_TOOLS, statisticTool(statistics)];
