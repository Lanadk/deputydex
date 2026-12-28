import type { ContentEntity } from "@/app/domains/assistant/entities/content.entity";

/** Le groupe technique des non-inscrits, sans législature : ce n'est pas un groupe à montrer. */
const TECHNICAL = "NI";

const codesOf = (group: ContentEntity | undefined) => (Array.isArray(group?.codes) ? group.codes.map(String) : []);

/** « NI-17 » : le code des non-inscrits de la dernière législature indexée ; `null` si aucun ne l'est. */
export function latestNonInscritCode(groups: ContentEntity[]): string | null {
    const numbers = codesOf(groups.find(({ id }) => id === TECHNICAL)).flatMap((code) => /^NI-(\d+)$/.exec(code)?.[1] ?? []).map(Number);
    return numbers.length ? `NI-${Math.max(...numbers)}` : null;
}

/** Un groupe ou un député où « NI » laisse la place au code de sa législature. */
export function withoutTechnicalGroup(item: ContentEntity, latest: string | null): ContentEntity {
    if (!latest) return item;
    if (item.currentGroup === TECHNICAL) return { ...item, currentGroup: latest };
    if (item.id !== TECHNICAL) return item;
    return { ...item, currentCode: latest, codes: codesOf(item).filter((code) => code !== TECHNICAL) };
}