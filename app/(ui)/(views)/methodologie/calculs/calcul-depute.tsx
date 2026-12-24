"use client";

import React from "react";
import { SelectLib } from "@/app/(ui)/component-library/molecules/select/select-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { datasetsGateway } from "@/app/(ui)/gateways/datasets/datasets.gateway";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";
import { PresenceCalcul } from "@/app/(ui)/(views)/methodologie/calculs/presence-calcul";
import { ScoreCalcul } from "@/app/(ui)/(views)/methodologie/calculs/score-calcul";
import { RemunerationCalcul } from "@/app/(ui)/(views)/methodologie/calculs/remuneration-calcul";
import type { MethodologieThemeId } from "@/app/(ui)/(views)/methodologie/methodologie.types";
import { assertNever } from "@/app/_shared/utils/assert-never";

export interface CalculProps {
    uid: string;
    nom: string;
    legislature: number;
    /** Date de la dernière mise à jour des données, au format français ; null si inconnue. */
    donneesAu: string | null;
}

function Calcul({ themeId, ...props }: Readonly<CalculProps & { themeId: MethodologieThemeId }>) {
    switch (themeId) {
        case "presence":
            return <PresenceCalcul {...props} />;
        case "score":
            return <ScoreCalcul {...props} />;
        case "remuneration":
            return <RemunerationCalcul {...props} />;
        default:
            return assertNever(themeId);
    }
}

/** « Refaites le calcul » : les vrais chiffres d'un député, dans la législature choisie en haut de page. */
export function CalculDepute({ themeId, uid, onChoisir }: Readonly<{ themeId: MethodologieThemeId; uid: string; onChoisir: (uid: string) => void }>) {
    const { legislature } = useLegislature();
    const numero = legislature?.number ?? null;
    const liste = useAsyncData(numero === null ? null : () => deputesGateway.getDeputesList(numero), `methodologie-deputes|${numero}`);
    const miseAJour = useAsyncData(() => datasetsGateway.getLastUpdate(), "methodologie-mise-a-jour");

    if (liste.error) return <ErrorStateLib message="La liste des députés n'a pas pu être chargée." onRetry={liste.retry} />;
    if (numero === null || !liste.data) return <p className="text-sm text-subtitle-accent">Chargement des députés…</p>;

    const options = liste.data
        .map((d) => ({ value: d.uid, label: `${d.nom ?? ""} ${d.prenom ?? ""}${d.groupeCode ? ` (${d.groupeCode})` : ""}`.trim() }))
        .sort((a, b) => a.label.localeCompare(b.label, "fr"));
    const depute = liste.data.find((d) => d.uid === uid);
    const donneesAu = miseAJour.data ? new Date(miseAJour.data).toLocaleDateString("fr-FR") : null;

    return (
        <div className="flex flex-col gap-4">
            <SelectLib
                label={`Choisissez un député de la ${numero}ᵉ législature`}
                placeholder="Sélectionner un nom"
                options={options}
                value={depute ? uid : ""}
                onChange={onChoisir}
                className="max-w-md"
            />
            {depute && (
                <Calcul
                    key={`${uid}|${numero}`}
                    themeId={themeId}
                    uid={uid}
                    nom={`${depute.prenom ?? ""} ${depute.nom ?? ""}`.trim()}
                    legislature={numero}
                    donneesAu={donneesAu}
                />
            )}
        </div>
    );
}
