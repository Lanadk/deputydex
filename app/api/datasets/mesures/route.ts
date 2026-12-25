import { createStaticReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { getMesuresMethodologieUseCase } from "@/app/domains/datasets/use-cases/get-mesures-methodologie.use-case";
import { prismaMesuresMethodologieRepository } from "@/app/infrastructure/datasets/repositories/prisma-mesures-methodologie.repository";

export const GET = createStaticReadRoute({
    run: () => getMesuresMethodologieUseCase(prismaMesuresMethodologieRepository),
    cacheKey: () => ["datasets-mesures-methodologie"],
    messages: {},
});
