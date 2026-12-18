import { Landmark } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ParagraphItem, RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { fetchProximite, ProximiteRecitData } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/proximite-entre-groupes/proximite-entre-groupes.helpers";
import { GroupeProximiteGouvernementDTO } from "@/app/domains/groupes/dto/groupes-proximite.dto";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";

/** Table "proximité avec le groupe de référence du gouvernement" : l'autre groupe de chaque paire impliquant ce groupe de référence. */
export type GroupeProximiteGouvernementTableRow = GroupeProximiteGouvernementDTO & { rank: number };

const TABLES = {
    "table-proximite-gouvernement": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeProximiteGouvernementTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeProximiteGouvernementTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "taux", header: "Votes identiques", align: "center", cell: (r: GroupeProximiteGouvernementTableRow) => `${r.tauxProximite}%` },
            { id: "communs", header: "Scrutins comparés", align: "center", cell: (r: GroupeProximiteGouvernementTableRow) => r.nbScrutinsCommuns },
        ],
        getRowKey: (r: GroupeProximiteGouvernementTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeProximiteGouvernementTableRow>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const table = makeRegistryHelper(TABLES, "TableConfig");

function buildGouvernementRecit(dto: ProximiteRecitData | undefined): ParagraphItem[] {
    if (!dto) return [{ type: "text", content: "Données indisponibles pour l'instant." }];
    if (!dto.gouvernementReference) {
        return [{ type: "text", content: `Pas de groupe de référence du gouvernement défini pour la ${dto.legislature}ᵉ législature.` }];
    }
    const plusProche = dto.proximiteGouvernement[0];
    const plusEloigne = dto.proximiteGouvernement[dto.proximiteGouvernement.length - 1];
    if (!plusProche || !plusEloigne) {
        return [{ type: "text", content: "Données indisponibles pour l'instant." }];
    }

    const ref = dto.gouvernementReference;

    const items: ParagraphItem[] = [
        {
            type: "text",
            content: `Pour la ${dto.legislature}ᵉ législature, le groupe de référence retenu pour le gouvernement est ${ref.label} (${ref.code}). Chaque groupe est comparé à lui, avec la même méthode que ci-dessus.`,
        },
        {
            type: "highlight",
            content: `${plusProche.groupeLabel} est le groupe qui vote le plus souvent comme ${ref.code} : ${plusProche.tauxProximite}% de positions identiques.`,
        },
    ];
    if (plusEloigne.groupeCode !== plusProche.groupeCode) {
        items.push({
            type: "text",
            content: `${plusEloigne.groupeLabel} est celui qui s'en démarque le plus, avec seulement ${plusEloigne.tauxProximite}% de positions identiques.`,
        });
    }

    return items;
}

export const PROXIMITE_ENTRE_GROUPES_GOUVERNEMENT_SECTION = defineSection({
    id: "proximite-entre-groupes-gouvernement",
    label: "Proximité avec le groupe du gouvernement",
    icon: Landmark,
    description: "La même mesure, vue depuis le groupe de référence du gouvernement : à quel point chaque " +
        "groupe vote-t-il comme lui ?",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature: leg }: ThemeParams) => {
        const { proximite } = await fetchProximite(leg);

        const tableRows: GroupeProximiteGouvernementTableRow[] = proximite.proximiteGouvernement.map((g, i) => ({ ...g, rank: i + 1 }));

        return {
            "proximite-gouvernement-recit": { legislature: leg, ...proximite },
            "table-proximite-gouvernement": tableRows,
        };
    },
    blocks: [
        {
            type: "paragraph",
            colSpan: 4,
            dataId: "proximite-gouvernement-recit",
            render: buildGouvernementRecit,
        },
        {
            type: "table",
            colSpan: 4,
            ...table("table-proximite-gouvernement"),
            title: "Proximité de chaque groupe avec le groupe de référence du gouvernement",
            export: {
                filenameBase: "proximite-gouvernement",
                csvColumns: [
                    { header: "N°", value: (r) => r.rank },
                    { header: "Groupe", value: (r) => r.groupeLabel },
                    { header: "Votes identiques", value: (r) => `${r.tauxProximite}%` },
                    { header: "Scrutins comparés", value: (r) => r.nbScrutinsCommuns },
                ],
            },
        },
    ],
});
