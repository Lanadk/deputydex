import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getPresidenceAssembleeUseCase } from "@/app/domains/legislatures/use-cases/get-presidence-assemblee.use-case";
import { prismaPresidenceAssembleeRepository } from "@/app/infrastructure/legislatures/repositories/prisma-presidence-assemblee.repository";

export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getPresidenceAssembleeUseCase(prismaPresidenceAssembleeRepository, legislature),
    cacheKey: ({ legislature }) => ["presidence-assemblee", legislature],
    messages: { NOT_FOUND: "Aucune présidence de l'Assemblée connue pour cette législature" },
});
