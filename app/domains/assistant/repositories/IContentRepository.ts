import type { ContentEntity, ContentKind, ContentPage, ContentQuery } from "@/app/domains/assistant/entities/content.entity";

export interface IContentRepository {
    search(kind: ContentKind, query: ContentQuery): Promise<ContentPage>;
    /** Les documents de ces identifiants ; ceux qui n'existent pas sont absents. */
    findByIds(kind: ContentKind, ids: string[]): Promise<ContentEntity[]>;
}
