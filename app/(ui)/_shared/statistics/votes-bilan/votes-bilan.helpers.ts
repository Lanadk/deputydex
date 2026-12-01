import { GroupeVotesBilanDTO } from "@/app/domains/groupes/dto/groupe-votes-bilan.dto";
import { totalPositions, VOTES_BILAN_POSITIONS, votesBilanPositionLabel, votesBilanPositions, votesPresents } from "@/app/domains/groupes/votes-bilan";
import { MultiDatum, SeriesConfig, SimpleDatum } from "@/app/(ui)/component-library/template/sections/block-section/chart-config.types";

/**
 * Bilan des votes des groupes (pour / contre / abstention / non-votant /
 * absent, en nombres) mis en forme pour les blocs de page : Chiffres clés
 * (thème « positions de vote ») et fiche groupe (onglet Votes).
 */

export const nombre = (n: number) => n.toLocaleString("fr-FR");

/** « 9 958 sur 10 040 » : scrutins participés sur scrutins tenus pendant que le groupe existait. */
export function scrutinsParticipes(bilan: GroupeVotesBilanDTO): string {
    return `${nombre(bilan.nbScrutinsParticipes)} sur ${nombre(bilan.nbScrutins)}`;
}

/** Une barre par groupe, les cinq positions empilées. */
export function bilanGroupesChart(bilans: GroupeVotesBilanDTO[], { avecAbsents = true } = {}): { data: MultiDatum[]; series: SeriesConfig[] } {
    const positions = VOTES_BILAN_POSITIONS.filter((p) => avecAbsents || p !== "absent");
    return {
        data: bilans.map((bilan) => {
            const datum: MultiDatum = { label: bilan.groupeCode };
            for (const { position, value } of votesBilanPositions(bilan)) {
                if (positions.includes(position)) datum[position] = value;
            }
            return datum;
        }),
        series: positions.map((position) => ({ dataKey: position, label: votesBilanPositionLabel(position), stack: "votes" })),
    };
}

/**
 * Une barre par groupe : présents (pour + contre + abstention + non-votant)
 * empilés avec les absents. En pourcentage, chaque barre fait 100 % : les
 * groupes se comparent malgré leurs tailles différentes.
 */
export function presentsAbsentsGroupesChart(bilans: GroupeVotesBilanDTO[], { enPourcentage = false } = {}): { data: MultiDatum[]; series: SeriesConfig[] } {
    const pourcent = (valeur: number, total: number) => (total > 0 ? Math.round((valeur / total) * 1000) / 10 : 0);
    return {
        data: bilans.map((bilan) => {
            const presents = votesPresents(bilan);
            if (!enPourcentage) return { label: bilan.groupeCode, presents, absents: bilan.absent };
            const total = totalPositions(bilan);
            const partPresents = pourcent(presents, total);
            // Les absents complètent à 100 : deux arrondis séparés pourraient donner 99,9 ou 100,1.
            return { label: bilan.groupeCode, presents: partPresents, absents: total > 0 ? Math.round((100 - partPresents) * 10) / 10 : 0 };
        }),
        series: [
            { dataKey: "presents", label: "Présents (pour, contre, abstention, non-votant)", stack: "positions" },
            { dataKey: "absents", label: "Absents", stack: "positions" },
        ],
    };
}

/** Une barre par position, pour un seul groupe. */
export function bilanGroupeChart(bilan: GroupeVotesBilanDTO): SimpleDatum[] {
    return votesBilanPositions(bilan).map(({ label, value }) => ({ label, value }));
}

/** Part (en %, 1 décimale) d'une valeur dans toutes les positions du groupe ; « — » sans position. */
export function partDesPositions(bilan: GroupeVotesBilanDTO, valeur: number): string {
    const total = totalPositions(bilan);
    return total > 0 ? `${(Math.round((valeur / total) * 1000) / 10).toLocaleString("fr-FR")} %` : "—";
}
