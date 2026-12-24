"use client";

import React, { useState } from "react";
import { RangeStepperLib } from "@/app/(ui)/component-library/molecules/range-stepper/range-stepper-lib";
import { palierRetenueLabel, palierSelonParticipation, seuilsParticipation, type PalierRetenue } from "@/app/domains/remuneration/remuneration-rules";

const COULEURS: Record<PalierRetenue, string> = {
    aucune: "var(--ui-success)",
    tiers: "var(--ui-warning)",
    deux_tiers: "var(--ui-danger)",
};

/** « Combien de votes faut-il ? » : le palier de retenue d'une session, au curseur. */
export function SeuilRetenue() {
    const [votes, setVotes] = useState(12);
    const [exprimes, setExprimes] = useState(7);
    const participations = Math.min(exprimes, votes);
    const palier = palierSelonParticipation(participations, votes);
    const { sansRetenue } = seuilsParticipation(votes);

    return (
        <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-4">
                <RangeStepperLib label="Votes solennels dans la session" value={votes} onChange={setVotes} min={1} max={40} valueLabel={`${votes}`} />
                <RangeStepperLib label="Votes auxquels le député a pris part" value={participations} onChange={setExprimes} max={votes} valueLabel={`${participations}`} />
            </div>
            <div role="status" className="rounded-lg border border-l-4 border-main bg-surface-2 p-4" style={{ borderLeftColor: COULEURS[palier] }}>
                <p className="text-sm">Retenue :</p>
                <p className="text-xl font-bold" style={{ color: COULEURS[palier] }}>{palierRetenueLabel(palier)}</p>
                <p className="mt-1 text-sm">
                    {participations} votes sur {votes}. Il en faut au moins {sansRetenue} pour éviter toute retenue.
                </p>
            </div>
        </div>
    );
}
