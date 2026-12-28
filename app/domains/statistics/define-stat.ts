import { StatDescriptor } from "@/app/domains/statistics/stat-descriptor.types";
import { StatDomain } from "@/app/_shared/statistics/stat-scope.types";

/**
 * Construit une StatDescriptor avec un id namespacé "<domain>.<slug>",
 * garanti unique par construction — deux domaines ne peuvent pas collisionner
 * quand le catalogue agrège tous les registries (voir stats-catalog.ts).
 */
export function defineStat(
    domain: StatDomain,
    slug: string,
    def: Omit<StatDescriptor, "id" | "slug" | "domain">
): StatDescriptor {
    return { ...def, id: `${domain}.${slug}`, slug, domain };
}
