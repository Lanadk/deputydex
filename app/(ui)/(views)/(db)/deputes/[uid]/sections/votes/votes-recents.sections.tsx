import React from "react";
import Link from "next/link";
import { ListChecks } from "lucide-react";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { votePositionColor } from "@/app/(ui)/_shared/adapter/vote-position.adapter";
import { DeputeRecentVoteDTO } from "@/app/domains/deputes/dto/depute-recent-vote.dto";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import type { DeputeParams } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/depute-params.types";

const TABLES = {
    "depute-recent-votes-table": {
        title: "Derniers votes",
        subtitle: "Les 20 derniers scrutins auxquels ce député a participé",
        columns: [
            {
                id: "rebelle",
                header: "",
                align: "center",
                width: 32,
                cell: (r: DeputeRecentVoteDTO) => r.isRebel ? (
                    <span title="Vote rebelle : différent du groupe" style={{ cursor: "help" }}>
                        ❗
                    </span>
                ) : null,
            },
            {
                id: "titre",
                header: "Scrutin",
                align: "left",
                // Fiche Députédex en lien principal, page de l'AN en lien secondaire (issue #170).
                cell: (r: DeputeRecentVoteDTO) => (
                    <span>
                        <Link href={`/scrutins/${r.scrutinUid}`} className="summary-list-card__link">
                            {r.titre ?? `Scrutin ${r.scrutinUid}`}
                        </Link>
                        {r.lienAN && (
                            <a
                                href={r.lienAN}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ml-1 text-xs text-subtitle-accent hover:underline"
                                aria-label="Voir le scrutin sur le site de l'Assemblée nationale"
                                title="Voir sur le site de l'Assemblée nationale"
                            >
                                ↗
                            </a>
                        )}
                    </span>
                ),
            },
            {
                id: "date",
                header: "Date",
                align: "center",
                width: 110,
                cell: (r: DeputeRecentVoteDTO) => r.date ? new Date(r.date).toLocaleDateString("fr-FR") : "—",
            },
            {
                id: "position",
                header: "Position",
                align: "center",
                width: 110,
                cell: (r: DeputeRecentVoteDTO) => (
                    <span style={{ color: votePositionColor(r.position), fontWeight: 600 }}>
                        {r.position}
                    </span>
                ),
            },
            {
                id: "groupe",
                header: "Groupe",
                align: "center",
                width: 110,
                cell: (r: DeputeRecentVoteDTO) => r.groupePosition ? (
                    <span style={{ color: votePositionColor(r.groupePosition), fontWeight: 600 }}>
                        {r.groupePosition}
                    </span>
                ) : "—",
            },
        ],
        getRowKey: (r: DeputeRecentVoteDTO) => r.scrutinUid,
        pagination: { pageSize: 10 },
    } satisfies RegistryEntry<TableConfig<DeputeRecentVoteDTO>>,
};

const table = makeRegistryHelper(TABLES, "TableConfig");

export const DEPUTE_VOTES_RECENTS_SECTION = defineSection({
    id: "votes-recents",
    label: "Votes récents",
    icon: ListChecks,
    description: "Ses derniers votes sur cette législature",
    cols: 4,
    lazy: true,
    fetch: async ({ uid, legislature }: DeputeParams) => {
        const recentVotes = await deputesGateway.getDeputeRecentVotes(uid, legislature);
        return { "depute-recent-votes-table": recentVotes };
    },
    blocks: [
        {
            type: "table",
            colSpan: 4,
            ...table("depute-recent-votes-table"),
        },
    ],
});
