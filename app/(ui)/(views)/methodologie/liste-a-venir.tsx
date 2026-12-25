"use client";

import React from "react";
import Link from "next/link";
import type { MethodologieAVenir } from "@/app/(ui)/components/methodologie/a-venir";

/** Les méthodologies à écrire d'un thème, rangées par page du site ; repliées pour ne pas charger la bibliothèque. */
export function ListeAVenir({ liste, ouverte }: Readonly<{ liste: MethodologieAVenir[]; ouverte: boolean }>) {
    const lieux = [...new Set(liste.map((m) => m.lieu))];

    return (
        <details key={String(ouverte)} open={ouverte || undefined} className="rounded-xl border border-dashed border-main p-4">
            <summary className="cursor-pointer text-sm font-semibold text-subtitle-accent">Bientôt disponibles ({liste.length})</summary>
            <div className="flex flex-col gap-5 pt-4">
                {lieux.map((lieu) => (
                    <div key={lieu} className="flex flex-col gap-2">
                        <h3 className="text-xs font-semibold uppercase tracking-widest text-subtitle-accent">{lieu}</h3>
                        <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                            {liste.filter((m) => m.lieu === lieu).map((m) => (
                                <li key={m.id}>
                                    <Link href={`/methodologie/graphiques/${m.id}`} prefetch={false} className="text-sm hover:text-accent hover:underline">{m.titre}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </details>
    );
}
