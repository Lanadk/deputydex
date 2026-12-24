"use client";

import React from "react";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { remunerationGateway } from "@/app/(ui)/gateways/remuneration/remuneration.gateway";
import { palierRetenueLabel } from "@/app/domains/remuneration/remuneration-rules";
import { ACiter } from "@/app/(ui)/(views)/methodologie/calculs/a-citer";
import type { CalculProps } from "@/app/(ui)/(views)/methodologie/calculs/calcul-depute";

const euros = (montant: number) => montant.toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export function RemunerationCalcul({ uid, nom, legislature, donneesAu }: Readonly<CalculProps>) {
    const { data, error, loading, retry } = useAsyncData(() => remunerationGateway.getDeputeRemuneration(uid, legislature), `remuneration|${uid}|${legislature}`);

    if (error) return <ErrorStateLib message="La rémunération n'a pas pu être chargée." onRetry={retry} />;
    if (loading || !data) return <p className="text-sm text-subtitle-accent">Calcul en cours…</p>;

    return (
        <div className="flex flex-col gap-4">
            <p className="text-sm" role="status">
                Brut mensuel moyen estimé : <strong className="text-accent">{euros(data.brutMensuelMoyen)}</strong>. Retenues cumulées :{" "}
                <strong>{euros(data.cumul.retenues)}</strong>.
            </p>
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-left text-subtitle-accent">
                            <th scope="col" className="py-1 pr-3 font-medium">Session</th>
                            <th scope="col" className="py-1 pr-3 text-right font-medium">Votes solennels pris en compte</th>
                            <th scope="col" className="py-1 pr-3 text-right font-medium">Participations</th>
                            <th scope="col" className="py-1 font-medium">Retenue</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.sessions.map((s) => (
                            <tr key={s.session} className="border-t border-main">
                                <th scope="row" className="py-1.5 pr-3 text-left font-normal">{s.session}</th>
                                <td className="py-1.5 pr-3 text-right">{s.scrutinsSolennels - s.nonVotesStatutaires}</td>
                                <td className="py-1.5 pr-3 text-right">{s.participations}</td>
                                <td className="py-1.5">{s.enCours ? "Session en cours" : palierRetenueLabel(s.palier)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <ACiter
                uid={uid}
                donneesAu={donneesAu}
                phrase={`${legislature}ᵉ législature : l'indemnité brute de ${nom} est estimée à ${euros(data.brutMensuelMoyen)} par mois en moyenne, hors frais de mandat, retenues maximales théoriques déduites.`}
            />
        </div>
    );
}
