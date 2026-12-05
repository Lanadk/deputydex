import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputeDossierContributionsUseCase } from "@/app/domains/deputes/use-cases/get-depute-dossier-contributions.use-case";
import { prismaDeputeDossiersRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-dossiers.repository";

export const GET = createReadRoute({
    parseParams: (params: { uid: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ uid, legislature }) => getDeputeDossierContributionsUseCase(prismaDeputeDossiersRepository, uid, legislature),
    cacheKey: ({ uid, legislature }) => ["depute-dossiers", uid, legislature],
});
