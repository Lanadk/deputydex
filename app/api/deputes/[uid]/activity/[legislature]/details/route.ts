import { createReadRoute, parseDateQueryParam } from "@/app/_shared/result-pattern/create-read-route";
import { isErr, ok } from "@/app/_shared/result-pattern/result";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputeActivityDetailsUseCase } from "@/app/domains/deputes/use-cases/get-depute-activity-details.use-case";
import { prismaDeputeActivityDetailsRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-activity-details.repository";

export const GET = createReadRoute({
    parseParams: (params: { uid: string; legislature: string }, req: Request) => {
        const parsed = parseLegislatureParams(params);
        if (isErr(parsed)) return parsed;
        const date = parseDateQueryParam(req);
        if (isErr(date)) return date;
        return ok({ ...parsed.data, ...date.data });
    },
    run: ({ uid, legislature, date }) => getDeputeActivityDetailsUseCase(prismaDeputeActivityDetailsRepository, uid, legislature, date),
    cacheKey: ({ uid, legislature, dateParam }) => ["depute-activity-details", uid, legislature, dateParam],
});
