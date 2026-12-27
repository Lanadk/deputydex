import { SearchOptionsDTO } from "@/app/domains/search/dto/search-options.dto";
import { DeputyEntity, LexiconEntity } from "@/app/domains/search/entities/lexicon.entity";

export const deputyName = (deputy: DeputyEntity): string => `${deputy.firstName} ${deputy.lastName}`.trim();

export function mapEntityToSearchOptionsDTO({ groups, deputies }: LexiconEntity): SearchOptionsDTO {
    return {
        groups: groups.map(({ id, label, codes }) => ({ id, label, codes })),
        // « Nom Prénom » : la liste se parcourt par le nom de famille.
        deputies: deputies.map((deputy) => ({
            uid: deputy.id,
            name: `${deputy.lastName} ${deputy.firstName}`.trim(),
            groupCodes: deputy.groupCodes,
        })),
    };
}
