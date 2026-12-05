import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputeDossierAmendementsUseCase } from "@/app/domains/deputes/use-cases/get-depute-dossier-amendements.use-case";
import { prismaDeputeDossiersRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-dossiers.repository";

export const GET = createReadRoute({
    parseParams: (params: { uid: string; legislature: string; dossierUid: string }) => parseLegislatureParams(params),
    run: ({ uid, legislature, dossierUid }) => getDeputeDossierAmendementsUseCase(prismaDeputeDossiersRepository, uid, legislature, dossierUid),
    cacheKey: ({ uid, legislature, dossierUid }) => ["depute-dossier-amendements", uid, legislature, dossierUid],
});
