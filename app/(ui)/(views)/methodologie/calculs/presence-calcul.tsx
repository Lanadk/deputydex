"use client";

import React from "react";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { ACiter } from "@/app/(ui)/(views)/methodologie/calculs/a-citer";
import type { CalculProps } from "@/app/(ui)/(views)/methodologie/calculs/calcul-depute";

export function PresenceCalcul({ uid, nom, legislature, donneesAu }: Readonly<CalculProps>) {
    const { data, error, loading, retry } = useAsyncData(() => deputesGateway.getDeputePresenceBilan(uid, legislature), `presence|${uid}|${legislature}`);

    if (error) return <ErrorStateLib message="La présence n'a pas pu être chargée." onRetry={retry} />;
    if (loading || data === undefined) return <p className="text-sm text-subtitle-accent">Calcul en cours…</p>;
    if (data === null || data.taux === null) return <p className="text-sm">Aucun jour attendu mesuré pour {nom} sur cette législature.</p>;

    const taux = data.taux.toLocaleString("fr-FR");
    return (
        <div className="flex flex-col gap-4">
            <p className="flex flex-wrap items-center gap-3 text-center" role="status">
                <span className="flex flex-col">
                    <strong className="text-3xl">{data.joursPresents}</strong>
                    <span className="text-xs text-subtitle-accent">jours présents</span>
                </span>
                <span className="text-2xl">÷</span>
                <span className="flex flex-col">
                    <strong className="text-3xl">{data.joursAttendus}</strong>
                    <span className="text-xs text-subtitle-accent">jours attendus</span>
                </span>
                <span className="text-2xl">=</span>
                <span className="flex flex-col">
                    <strong className="text-3xl text-accent">{taux} %</strong>
                    <span className="text-xs text-subtitle-accent">taux de présence</span>
                </span>
            </p>
            <ACiter
                uid={uid}
                donneesAu={donneesAu}
                phrase={`${legislature}ᵉ législature : les données publiques de l'Assemblée nationale gardent une trace de la présence de ${nom} ${data.joursPresents} jours sur ${data.joursAttendus} où sa présence était attendue (${taux} %).`}
            />
        </div>
    );
}
