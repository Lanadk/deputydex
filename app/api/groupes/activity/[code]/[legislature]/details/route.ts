import { createReadRoute, parseDateQueryParam } from "@/app/_shared/result-pattern/create-read-route";
import { isErr, ok } from "@/app/_shared/result-pattern/result";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getGroupeActivityDetailsUseCase } from "@/app/domains/groupes/use-cases/get-groupe-activity-details.use-case";
import {
    prismaGroupeActivityDetailsRepository
} from "@/app/infrastructure/groupes/repositories/prisma-groupe-activity-details.repository";

export const GET = createReadRoute({
    parseParams: (params: { code: string; legislature: string }, req: Request) => {
        const parsed = parseLegislatureParams(params);
        if (isErr(parsed)) return parsed;
        const date = parseDateQueryParam(req);
        if (isErr(date)) return date;
        return ok({ ...parsed.data, ...date.data });
    },
    run: ({ code, legislature, date }) => getGroupeActivityDetailsUseCase(prismaGroupeActivityDetailsRepository, code, legislature, date),
    cacheKey: ({ code, legislature, dateParam }) => ["groupe-activity-details", code, legislature, dateParam],
});
