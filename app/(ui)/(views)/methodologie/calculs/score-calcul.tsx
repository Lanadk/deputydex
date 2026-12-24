"use client";

import React from "react";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { ACiter } from "@/app/(ui)/(views)/methodologie/calculs/a-citer";
import type { CalculProps } from "@/app/(ui)/(views)/methodologie/calculs/calcul-depute";

export function ScoreCalcul({ uid, nom, legislature, donneesAu }: Readonly<CalculProps>) {
    const { data, error, loading, retry } = useAsyncData(() => deputesGateway.getDeputeScore(uid, legislature), `score|${uid}|${legislature}`);

    if (error) return <ErrorStateLib message="Le score n'a pas pu être chargé." onRetry={retry} />;
    if (loading || !data) return <p className="text-sm text-subtitle-accent">Calcul en cours…</p>;
    if (data.presideAssemblee) return <p className="text-sm">{nom} a présidé l&apos;Assemblée pendant cette législature et n&apos;a donc pas de score.</p>;
    if (data.composantes.length === 0) return <p className="text-sm">Aucun score pour {nom} sur cette législature.</p>;

    return (
        <div className="flex flex-col gap-4">
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-left text-subtitle-accent">
                            <th scope="col" className="py-1 pr-3 font-medium">Thème</th>
                            <th scope="col" className="py-1 pr-3 text-right font-medium">Résultat sur 100</th>
                            <th scope="col" className="py-1 text-right font-medium">Poids</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.composantes.map((c) => (
                            <tr key={c.id} className="border-t border-main">
                                <th scope="row" className="py-1.5 pr-3 text-left font-normal">{c.label}</th>
                                <td className="py-1.5 pr-3 text-right">{c.score ?? "écarté"}</td>
                                <td className="py-1.5 text-right">{c.poids.toLocaleString("fr-FR")} %</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {data.score === null ? (
                <p className="text-sm" role="status">Pas assez de thèmes mesurés pour classer {nom}.</p>
            ) : (
                <>
                    <p className="text-sm" role="status">
                        La moyenne de ces résultats, pondérée par les poids, place {nom} au rang <strong>{data.rang}</strong> sur {data.effectif} députés
                        classés, soit un score de <strong className="text-accent">{data.score} sur 100</strong>.
                    </p>
                    <ACiter
                        uid={uid}
                        donneesAu={donneesAu}
                        phrase={`${legislature}ᵉ législature : avec un score d'activité de ${data.score} sur 100, ${nom} devance ${data.score} % des députés classés (rang ${data.rang} sur ${data.effectif}).`}
                    />
                </>
            )}
        </div>
    );
}
