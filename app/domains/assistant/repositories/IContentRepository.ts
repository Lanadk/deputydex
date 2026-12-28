import type { ContentEntity, ContentKind, ContentPage, ContentQuery, ContentTally, TallyQuery } from "@/app/domains/assistant/entities/content.entity";

export interface IContentRepository {
    search(kind: ContentKind, query: ContentQuery): Promise<ContentPage>;
    /** Compte tous les documents, sans les lire. */
    tally(kind: ContentKind, query: TallyQuery): Promise<ContentTally>;
    /** Les documents de ces identifiants ; ceux qui n'existent pas sont absents. */
    findByIds(kind: ContentKind, ids: string[]): Promise<ContentEntity[]>;
}
