import { fromRepository, type AppError } from "@/app/_shared/result-pattern/app-error";
import { isErr, ok, type Result } from "@/app/_shared/result-pattern/result";
import type { ContentEntity, ContentKind } from "@/app/domains/assistant/entities/content.entity";
import { CONTENT_KINDS } from "@/app/domains/assistant/references/content-kinds";
import type { IContentRepository } from "@/app/domains/assistant/repositories/IContentRepository";

export interface LocatedDocument {
    kind: ContentKind;
    item: ContentEntity;
}

const ALL_KINDS = Object.keys(CONTENT_KINDS) as ContentKind[];

/** Les documents de ces identifiants, dans quelque contenu qu'ils soient ; ceux qui n'existent pas sont absents. */
export async function locateDocumentsUseCase(repository: IContentRepository, ids: string[]): Promise<Result<LocatedDocument[], Extract<AppError, "DB_ERROR">>> {
    if (!ids.length) return ok([]);
    const found = await fromRepository(() => Promise.all(ALL_KINDS.map(async (kind) => (await repository.findByIds(kind, ids)).map((item) => ({ kind, item })))));
    return isErr(found) ? found : ok(found.data.flat());
}
