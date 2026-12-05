import "server-only";

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { Prisma } from "@/app/infrastructure/db/generated/prisma";
import type { FilterBarQuery } from "@/app/_shared/filtering/filter-bar.types";
import {IActeursRepository} from "@/app/domains/acteurs/repositories/IActeursRepository";
import {ActeurEntity} from "@/app/domains/acteurs/entities/acteurs.entity";

/**
 * La requête arrive passée par `sanitizeFilterBarQuery` (use-case) : seuls les champs et
 * opérateurs de `ACTEURS_FILTER_FIELDS` / `ACTEURS_SORT_OPTIONS` y restent, tous présents sur le modèle.
 */
const where = (query: FilterBarQuery) => query.where as Prisma.ActeursWhereInput;
const orderBy = (query: FilterBarQuery) => query.orderBy as Prisma.ActeursOrderByWithRelationInput[];

export const prismaActeursRepository: IActeursRepository = {
    async search(query: FilterBarQuery, page: number, pageSize: number
    ): Promise<{
        items: ActeurEntity[];
        total: number;
    }> {
        const skip = (page - 1) * pageSize;
        const take = pageSize;

        const [items, total] = await Promise.all([
            prisma.acteurs.findMany({
                where: where(query),
                orderBy: orderBy(query),
                skip,
                take,
            }),
            prisma.acteurs.count({
                where: where(query),
            }),
        ]);

        return { items, total };
    },

    async getById(id: string): Promise<ActeurEntity | null> {
        return prisma.acteurs.findUnique({
            where: { uid: id },
        });
    },

    async findManyForExport(query: FilterBarQuery, maxRows: number
    ): Promise<ActeurEntity[]> {
        return prisma.acteurs.findMany({
            where: where(query),
            orderBy: orderBy(query),
            take: maxRows,
        });
    },
};