"use client";

import React from "react";
import { ScoreWeightsLib } from "@/app/(ui)/component-library/organisms/score-weights/score-weights-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { SpinnerLib } from "@/app/(ui)/component-library/molecules/spinner/spinner-lib";
import type { ScoreBareme } from "@/app/(ui)/components/score/use-score-bareme";
import { SEUIL_POIDS_CLASSES } from "@/app/domains/deputes/score-personnalise";

const INFO_BAREME = (
    <>
        Noter un député, c&apos;est décider ce qui compte : voter, amender, questionner le Gouvernement, siéger en
        commission… Imposer un barème unique et figé serait un choix politique présenté comme une mesure neutre.
        <span className="mt-1 block">
            DeputyDex propose un barème par défaut et des scénarios, et laisse chacun régler les poids à sa main. Le
            score affiché est toujours celui du barème que vous avez choisi.
        </span>
    </>
);

const NOTE_SEUIL = `Un député n'a de score que s'il est classé sur au moins ${SEUIL_POIDS_CLASSES} % du poids.`;

/** Réglage du barème du score, branché sur le barème enregistré de l'utilisateur. */
export function ScoreBaremePanel({ score, className }: { score: ScoreBareme; className?: string }) {
    const { bareme, poids, appliquer } = score;
    if (bareme.error) return <ErrorStateLib message="Impossible de charger le barème du score." onRetry={bareme.retry} />;
    if (!bareme.data || poids === null) return <div className="flex justify-center p-6"><SpinnerLib /></div>;
    const { themes, scenarios } = bareme.data;
    const parDefaut = scenarios.find((s) => s.parDefaut);

    return (
        <ScoreWeightsLib
            className={className}
            themes={themes}
            scenarios={scenarios}
            defaultScenarioId={parDefaut?.id ?? ""}
            poids={poids}
            onChange={appliquer}
            info={INFO_BAREME}
            note={NOTE_SEUIL}
            defaultStatusText="Le barème proposé par DeputyDex. Choisissez un scénario ou réglez les poids : le score suivra."
        />
    );
}
