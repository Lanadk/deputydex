import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { ok } from "@/app/_shared/result-pattern/result";
import { getScrutinDetailUseCase } from "@/app/domains/scrutins/use-cases/get-scrutin-detail.use-case";
import { prismaScrutinDetailRepository } from "@/app/infrastructure/scrutins/repositories/prisma-scrutin-detail.repository";

export const GET = createReadRoute({
    parseParams: (params: { uid: string }) => ok(params),
    run: ({ uid }) => getScrutinDetailUseCase(prismaScrutinDetailRepository, uid),
    cacheKey: ({ uid }) => ["scrutin-detail", uid],
    messages: { NOT_FOUND: "Scrutin introuvable" },
});
