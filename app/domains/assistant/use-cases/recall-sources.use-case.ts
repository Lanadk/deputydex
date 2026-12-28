import { isErr } from "@/app/_shared/result-pattern/result";
import type { ExchangeEntity } from "@/app/domains/assistant/entities/exchange.entity";
import type { IContentRepository } from "@/app/domains/assistant/repositories/IContentRepository";
import { citedIds, describeSource, type SourceBook } from "@/app/domains/assistant/source-book";
import { locateDocumentsUseCase } from "@/app/domains/assistant/use-cases/locate-documents.use-case";

/** Au-delà, les sources les plus anciennes sont oubliées. */
export const MAX_RECALLED = 30;

const INTRO = `SOURCES DE TES RÉPONSES PRÉCÉDENTES
Ces documents existent : le site vient de les retrouver. Tu peux les citer de nouveau pour le même fait. Pour en dire plus, relis-les avec « lire », dans le contenu indiqué.`;

/**
 * Retrouve les documents cités dans les réponses précédentes, et les décrit au modèle, qui n'en revoit
 * pas les résultats. Ils sont relus dans le moteur : l'historique vient du navigateur et ne prouve rien.
 */
export async function recallSourcesUseCase(repository: IContentRepository, sources: SourceBook, history: ExchangeEntity[]): Promise<string> {
    const recentFirst = [...history].reverse().flatMap(({ answer }) => citedIds(answer));
    const located = await locateDocumentsUseCase(repository, [...new Set(recentFirst)].slice(0, MAX_RECALLED));
    // Sans ce rappel, le modèle peut encore chercher : une panne ici n'empêche pas de répondre.
    if (isErr(located) || !located.data.length) return "";
    const lines = located.data.map(({ kind, item }) => {
        sources.add(kind, item);
        return `- [${item.id}], contenu « ${kind} » : ${describeSource(kind, item)}`;
    });
    return [INTRO, ...lines].join("\n");
}
