"use client";

import React, { useState } from "react";
import { CheckboxLib } from "@/app/(ui)/component-library/molecules/checkbox/checkbox-lib";
import { classerJournee, type JourneeDepute, type VerdictJournee } from "@/app/domains/presence/presence-journee";

const CONTEXTE: [keyof JourneeDepute, string][] = [
    ["seanceAvecScrutin", "Il y a une séance avec un vote public"],
    ["convoqueEnCommission", "Sa commission se réunit"],
];

const ACTES: [keyof JourneeDepute, string][] = [
    ["votePersonnel", "Il vote en personne"],
    ["voteParDelegation", "Un collègue vote à sa place (délégation)"],
    ["parole", "Il prend la parole en séance"],
    ["presentEnCommission", "Il est noté présent en commission"],
];

const VERDICTS: Record<VerdictJournee, { titre: string; texte: string; couleur: string }> = {
    presente: { titre: "Compté présent", texte: "Ce jour augmente son taux : attendu, et une trace de sa présence existe.", couleur: "var(--ui-success)" },
    absente: { titre: "Compté absent", texte: "Ce jour baisse son taux : attendu, mais aucune trace de sa présence.", couleur: "var(--ui-danger)" },
    "hors-taux-presente": { titre: "Présent, hors du taux", texte: "Il n'était pas attendu : sa présence est enregistrée sans changer le taux.", couleur: "var(--ui-warning)" },
    "hors-taux": { titre: "Jour non compté", texte: "Il n'était pas attendu et rien ne le montre : le taux ne bouge pas.", couleur: "var(--lana-subtitle-accent)" },
};

const VOTES: (keyof JourneeDepute)[] = ["votePersonnel", "voteParDelegation"];

const DEPART: JourneeDepute = {
    seanceAvecScrutin: true,
    convoqueEnCommission: false,
    votePersonnel: false,
    voteParDelegation: true,
    parole: false,
    presentEnCommission: false,
};

/** « Présent ou absent ? » : on compose une journée et la règle donne le verdict. */
export function JourneePresence() {
    const [journee, setJournee] = useState(DEPART);
    // Sans vote public ce jour-là, personne ne peut voter.
    const effective = journee.seanceAvecScrutin ? journee : { ...journee, votePersonnel: false, voteParDelegation: false };
    const verdict = VERDICTS[classerJournee(effective)];
    const basculer = (cle: keyof JourneeDepute) => setJournee((j) => ({ ...j, [cle]: !j[cle] }));

    const groupe = (titre: string, cases: [keyof JourneeDepute, string][]) => (
        <div className="flex flex-col items-start gap-2" role="group" aria-label={titre}>
            <div className="text-xs font-semibold uppercase tracking-wide text-subtitle-accent">{titre}</div>
            {cases.map(([cle, label]) => (
                <CheckboxLib
                    key={cle}
                    label={label}
                    isChecked={effective[cle]}
                    disabled={!journee.seanceAvecScrutin && VOTES.includes(cle)}
                    onToggle={() => basculer(cle)}
                />
            ))}
        </div>
    );

    return (
        <div className="grid gap-4 md:grid-cols-[1fr_1fr_1.2fr]">
            {groupe("Ce jour-là", CONTEXTE)}
            {groupe("Ce que fait le député", ACTES)}
            <div role="status" className="rounded-lg border border-l-4 border-main bg-surface-2 p-4" style={{ borderLeftColor: verdict.couleur }}>
                <p className="text-xl font-bold" style={{ color: verdict.couleur }}>{verdict.titre}</p>
                <p className="mt-1 text-sm">{verdict.texte}</p>
            </div>
        </div>
    );
}
