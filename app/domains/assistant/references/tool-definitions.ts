import type { ToolDefinition } from "@/app/domains/assistant/entities/model-turn.entity";
import { CONTENT_KINDS } from "@/app/domains/assistant/references/content-kinds";

const KINDS = Object.keys(CONTENT_KINDS);
const kind = { type: "string", enum: KINDS };

export const TOOL_DEFINITIONS: ToolDefinition[] = [
    {
        name: "chercher",
        description:
            "Cherche dans un contenu et donne le total, puis des extraits. debats : chaque intervention en séance, interruptions comprises. " +
            "amendements, questions (écrites et au Gouvernement), reunions (agenda, commissions), scrutins (titre et résultat), " +
            "dossiers (titres des projets et propositions de loi, pas leur texte), deputes et groupes (pour trouver un identifiant). " +
            "Une expression exacte est comptée : nombre de documents et nombre de fois où elle est dite.",
        parameters: {
            type: "object",
            properties: {
                contenu: kind,
                mots: { type: "string", description: "Les mots du sujet, sans noms de députés ni dates. Ou le nom cherché, pour deputes et groupes." },
                expression: { type: "string", description: "Expression exacte à retrouver mot pour mot." },
                deputes: { type: "array", items: { type: "string" }, description: "Identifiants de députés (PA…)." },
                groupes: { type: "array", items: { type: "string" }, description: "Codes de groupes." },
                dossier: { type: "string", description: "Identifiant d'un dossier législatif." },
                legislature: { type: "integer" },
                depuis: { type: "string", description: "AAAA-MM-JJ" },
                jusqu_au: { type: "string", description: "AAAA-MM-JJ" },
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
            "votes : qui a voté quoi (scrutins).",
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
