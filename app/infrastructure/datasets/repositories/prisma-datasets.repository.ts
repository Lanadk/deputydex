import {IDatasetsRepository} from "@/app/domains/datasets/repositories/IDatasetsRepository";
import {prisma} from "@/app/infrastructure/db/prisma/prisma";


export const prismaDatasetsRepository: IDatasetsRepository = {

    async getLastUpdate(): Promise<Date | null> {
        try {
            const last = await prisma.monitorDataSetsUpdate.findFirst({
                orderBy: {
                    createdAt: "desc",
                },
            });

            return last?.createdAt ?? null;
        } catch (error) {
            throw new Error("Failed to fetch datasets lastUpdate", { cause: error });
        }
    },
};