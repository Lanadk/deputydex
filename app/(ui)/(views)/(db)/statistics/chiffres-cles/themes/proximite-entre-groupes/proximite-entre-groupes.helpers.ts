import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { GroupesProximiteDTO } from "@/app/domains/groupes/dto/groupes-proximite.dto";

export type ProximiteRecitData = { legislature: number } & GroupesProximiteDTO;

/**
 * "La proximité de vote entre groupes" — proximité de vote ENTRE groupes (pas la proximité
 * d'un·e député·e à son propre groupe, qui reste le thème `proximite-groupe`).
 * Route dédiée `/api/groupes/proximite/[legislature]` plutôt qu'une stat
 * catalogue : une paire de groupes ne rentre dans aucun shape `RawStatData`
 * (distribution/multi-series...) — même choix que `getGroupesAge`.
 * Source : `agg_groupes_stats_proximite_votes_legislature` (OK VALIDE côté
 * deputydex-data) ; méthodologie et périmètre dans
 * `IGroupesStatsRepository.getProximiteParPaire`. Les groupes renommés en
 * cours de législature sont additionnés sous leur code actuel côté domaine
 * (`groupe-lineage.constants.ts`, `groupes-proximite.mapper.ts`).
 *
 * Les deux sections appellent la même route (`useFetchSectionData` tourne
 * par section) — le second appel est servi par le cache serveur de la route
 * (`cachedRead`) quand il est actif, sans seconde requête SQL.
 */
export async function fetchProximite(legislature: number) {
    const [proximite, cards] = await Promise.all([
        groupesGateway.getGroupesProximite(legislature),
        groupesGateway.getGroupesCards(legislature),
    ]);
    return { proximite, cards };
}
