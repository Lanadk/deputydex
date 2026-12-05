import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { ok } from "@/app/_shared/result-pattern/result";
import { getActeurByIdUseCase } from "@/app/domains/acteurs/use-cases/get-acteur-by-id.use-case";
import { prismaActeursRepository } from "@/app/infrastructure/acteurs/repositories/prisma-acteurs.repository";

export const GET = createReadRoute({
    parseParams: (params: { id: string }) => ok(params),
    run: ({ id }) => getActeurByIdUseCase(prismaActeursRepository, id),
    cacheKey: ({ id }) => ["acteur-by-id", id],
    messages: { NOT_FOUND: "Acteur introuvable" },
});
