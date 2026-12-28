import { DebatEntity, DebatsPageEntity, InterventionDebatEntity, ParagrapheEntity } from "@/app/domains/debats/entities/debats.entity";
import { PrisesDeParoleCampEntity, PrisesDeParoleOrateurEntity } from "@/app/domains/debats/entities/prises-de-parole.entity";
import { DebatsFilters } from "@/app/domains/debats/filters/debats.filters";

export interface IDebatsRepository {
    /** Une page des débats, du plus récent au plus ancien. */
    getDebatsPage(filters: DebatsFilters): Promise<DebatsPageEntity>;
    /** null : débat inconnu. */
    getDebat(legislature: number, debatId: string): Promise<DebatEntity | null>;
    /** null : intervention inconnue, ou hors des débats affichés. */
    getInterventionDebat(interventionId: string): Promise<InterventionDebatEntity | null>;
    /** Les paragraphes d'un débat, dans l'ordre de la séance. */
    getParagraphes(legislature: number, debatId: string): Promise<ParagrapheEntity[]>;
    getDeputeDebats(uid: string, legislature: number): Promise<DebatEntity[]>;
    /** `perimetre` : un débat, une séance ou la législature (voir `prises-de-parole-perimetre.ts`). */
    getPrisesDeParoleCamps(legislature: number, perimetre: string): Promise<PrisesDeParoleCampEntity[]>;
    getPrisesDeParoleOrateurs(legislature: number, perimetre: string): Promise<PrisesDeParoleOrateurEntity[]>;
}
