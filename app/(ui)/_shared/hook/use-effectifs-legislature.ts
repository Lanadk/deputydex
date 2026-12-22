import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { effectifsDesGroupes } from "@/app/domains/groupes/groupes-effectifs";

export type Effectifs = { deputes: number | null; groupes: number | null; scrutins: number | null };

/**
 * Effectifs annoncés dans le titre d'une page, pour la législature choisie. Sur la législature en cours, ce
 * sont ceux lus côté serveur (déjà dans le HTML) ; sur une autre, on les charge (cartes de groupes, et
 * total des scrutins si la page en a besoin). `null` tant qu'ils ne sont pas connus : le titre reste alors générique.
 */
export function useEffectifsLegislature({
    legislature,
    serveur,
    besoins,
}: {
    legislature: number | null;
    serveur: Effectifs & { legislature: number | null };
    besoins: { groupes?: boolean; scrutins?: boolean };
}): Effectifs {
    const memeLegislature = legislature === null || legislature === serveur.legislature;

    const cartes = useAsyncData(
        !memeLegislature && besoins.groupes ? () => groupesGateway.getGroupesCards(legislature!) : null,
        `effectifs-groupes|${legislature}`
    );
    const scrutins = useAsyncData(
        !memeLegislature && besoins.scrutins
            ? () => statisticsGateway.fetchStat("scrutins", "total", { filters: { legislature: legislature! } })
            : null,
        `effectifs-scrutins|${legislature}`
    );

    if (memeLegislature) return { deputes: serveur.deputes, groupes: serveur.groupes, scrutins: serveur.scrutins };

    const deGroupes = cartes.data ? effectifsDesGroupes(cartes.data) : null;
    return {
        deputes: deGroupes?.deputes ?? null,
        groupes: deGroupes?.groupes ?? null,
        scrutins: scrutins.data?.shape === "scalar" ? Number(scrutins.data.value) : null,
    };
}