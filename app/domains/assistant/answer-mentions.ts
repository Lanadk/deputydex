import { normalizeForSearch } from "@/app/_shared/utils/string";
import type { AssistantMentionsDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";
import type { ContentEntity } from "@/app/domains/assistant/entities/content.entity";

export const NO_MENTIONS: AssistantMentionsDTO = { names: [], groupPages: {} };

const escaped = (name: string) => name.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

/** Un nom entier : ni « Ada Martin » dans « Ada Martin-Roy », ni un sigle dans un mot. */
export const namePattern = (name: string) => String.raw`(?<![\p{L}\d-])${escaped(name)}(?![\p{L}\d]|-\p{L})`;

/** L'espace et l'apostrophe s'écrivent de plusieurs façons. */
const spellings = (name: string) => namePattern(name).replace(/ /g, String.raw`\s`).replace(/['’]/g, "['’]");

/** « La France insoumise - NFP », « Non inscrits (groupe technique) » : la précision ne s'écrit pas dans une phrase. */
const shortLabel = (label: unknown) => (typeof label === "string" ? label.replace(/ (?:- |\().*$/, "") : "");

const text = (value: unknown) => (typeof value === "string" && value ? value : null);

const listOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

/** Les autres noms d'un groupe qui ne désignent que lui : ni un sigle, ni un mot qui demande un contexte (« verts »). */
const surnames = (group: ContentEntity): string[] =>
    listOf(group.aliases).flatMap((alias) => {
        const { text: name, match, unless } = alias as { text?: unknown; match?: unknown; unless?: unknown };
        return typeof name === "string" && name.length > 5 && match === "any" && !listOf(unless).length ? [name] : [];
    });

const wordsOf = (value: string) => normalizeForSearch(value).split(/[^\p{L}\p{N}]+/u).filter((word) => word.length > 3);

/** « {{groupe SOC}} (Socialistes) » : la parenthèse qui suit un sigle donne son nom, écrit comme le modèle veut. */
function namesAfterMarks(answer: string, group: ContentEntity, pageOf: (code: string) => string) {
    const known = new Set([text(group.label) ?? "", ...listOf(group.codes).map(String), ...listOf(group.aliases).map((alias) => String((alias as { text?: unknown }).text))].flatMap(wordsOf));
    return [...answer.matchAll(/\{\{groupe ([\w-]+)\}\}\s\(([^()\d]+)\)/g)].flatMap(([, code = "", name = ""]) => {
        const isItsOwn = listOf(group.codes).includes(code) && wordsOf(name).some((word) => known.has(word));
        return isItsOwn ? [{ name: name.trim(), url: pageOf(code), groupCode: code }] : [];
    });
}

/** Cherche dans la réponse les députés et les groupes du référentiel : le modèle n'a rien à marquer. */
export function mentionsIn(answer: string, deputies: ContentEntity[], groups: ContentEntity[]): AssistantMentionsDTO {
    const candidates = [
        ...deputies.map((deputy) => ({ label: `${deputy.firstName} ${deputy.lastName}`, url: `/deputes/${deputy.id}`, groupCode: text(deputy.currentGroup), flags: "gu" })),
        ...groups.flatMap((group) => {
            const groupCode = text(group.currentCode) ?? group.id;
            // « Renaissance » sans majuscule est un mot courant ; un nom de plusieurs mots ne l'est pas.
            return [shortLabel(group.label), ...surnames(group)].map((label) => ({
                label, url: `/groupes/${groupCode}`, groupCode, flags: label.includes(" ") || label !== shortLabel(group.label) ? "giu" : "gu",
            }));
        }),
    ];
    const names = candidates.filter(({ label }) => label).flatMap(({ label, url, groupCode, flags }) => {
        const written = new Set([...answer.matchAll(new RegExp(spellings(label), flags))].map(([name]) => name));
        return [...written].map((name) => ({ name, url, groupCode }));
    });
    const groupPages: Record<string, string> = {};
    for (const group of groups) {
        const codes: unknown[] = Array.isArray(group.codes) ? group.codes : [];
        // « LFI » réunit plusieurs sigles et n'a pas de page à son nom.
        for (const code of new Set([group.id, ...codes])) {
            if (typeof code !== "string" || !new RegExp(namePattern(code), "u").test(answer)) continue;
            groupPages[code] = `/groupes/${codes.includes(code) ? code : text(group.currentCode) ?? code}`;
        }
    }
    // Le nom donné juste après un sigle est le plus sûr : il mène à la page de ce sigle-là (« NI-16 », pas « NI-17 »).
    const marked = groups.flatMap((group) => namesAfterMarks(answer, group, (code) => groupPages[code] ?? `/groupes/${code}`));
    const byName = new Map([...names, ...marked].map((mention) => [mention.name, mention]));
    return { names: [...byName.values()], groupPages };
}
