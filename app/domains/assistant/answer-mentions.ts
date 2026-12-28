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

/** Cherche dans la réponse les députés et les groupes du référentiel : le modèle n'a rien à marquer. */
export function mentionsIn(answer: string, deputies: ContentEntity[], groups: ContentEntity[]): AssistantMentionsDTO {
    const candidates = [
        ...deputies.map((deputy) => ({ label: `${deputy.firstName} ${deputy.lastName}`, url: `/deputes/${deputy.id}`, groupCode: text(deputy.currentGroup) })),
        ...groups.map((group) => {
            const groupCode = text(group.currentCode) ?? group.id;
            return { label: shortLabel(group.label), url: `/groupes/${groupCode}`, groupCode };
        }),
    ];
    const names = candidates.filter(({ label }) => label).flatMap(({ label, url, groupCode }) => {
        const written = new Set([...answer.matchAll(new RegExp(spellings(label), "gu"))].map(([name]) => name));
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
    return { names, groupPages };
}
