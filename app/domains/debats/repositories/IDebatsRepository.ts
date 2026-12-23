import { DebatEntity, DebatsPageEntity, ParagrapheEntity } from "@/app/domains/debats/entities/debats.entity";
import { DebatsFilters } from "@/app/domains/debats/filters/debats.filters";

export interface IDebatsRepository {
    /** Une page des débats, du plus récent au plus ancien. */
    getDebatsPage(filters: DebatsFilters): Promise<DebatsPageEntity>;
    /** null : débat inconnu. */
    getDebat(legislature: number, debatId: string): Promise<DebatEntity | null>;
    /** Les paragraphes d'un débat, dans l'ordre de la séance. */
    getParagraphes(legislature: number, debatId: string): Promise<ParagrapheEntity[]>;
    getDeputeDebats(uid: string, legislature: number): Promise<DebatEntity[]>;
}
