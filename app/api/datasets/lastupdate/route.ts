import { createStaticReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { getLastUpdateUseCase } from "@/app/domains/datasets/use-cases/get-last-update.use-case";
import { prismaDatasetsRepository } from "@/app/infrastructure/datasets/repositories/prisma-datasets.repository";

export const GET = createStaticReadRoute({
    run: () => getLastUpdateUseCase(prismaDatasetsRepository),
    cacheKey: () => ["datasets-lastupdate"],
    messages: { NOT_FOUND: "Aucune date de mise à jour enregistrée" },
});
