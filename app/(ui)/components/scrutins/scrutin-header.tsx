import React from "react";
import Link from "next/link";
import { BadgeLib } from "lana-ui";
import type { ScrutinDetailDTO } from "@/app/contracts/api.types";
import { formatDateOnlyFr } from "@/app/_shared/utils/date";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import { dossierHref } from "@/app/(ui)/components/dossiers/dossier-href";
import { scrutinResultatColor } from "@/app/(ui)/_shared/adapter/scrutin-resultat.adapter";

export type ScrutinHeaderProps = {
    scrutin: ScrutinDetailDTO;
};

export const ScrutinHeader: React.FC<ScrutinHeaderProps> = ({ scrutin }) => {
    const resultatColor = scrutinResultatColor(scrutin.resultat.isAdopte);
    const date = formatDateOnlyFr(scrutin.date);

    return (
        <div className="relative w-full rounded-xl p-4 sm:p-6 overflow-hidden">
            {/* Bandeau de couleur : résultat du scrutin */}
            <div className="absolute top-0 left-0 h-3 w-full" style={{ backgroundColor: resultatColor }} />

            <div className="flex flex-col gap-4 p-2">
                <div className="flex flex-wrap items-center gap-2">
                    <h1 className="flex-1 text-3xl font-semibold">
                        Scrutin {scrutin.numero ? `n° ${scrutin.numero}` : ""}
                    </h1>
                    {scrutin.resultat.libelle && (
                        <BadgeLib
                            text={scrutin.resultat.libelle}
                            style={{ color: "var(--ui-white)", backgroundColor: resultatColor }}
                        />
                    )}
                </div>

                {scrutin.titre && <p className="text-base sm:text-lg">{capitalizeFirst(scrutin.titre)}</p>}

                <div className="flex flex-wrap items-center gap-2">
                    {date && <BadgeLib text={date} variant="secondary" />}
                    {scrutin.type.libelle && <BadgeLib text={capitalizeFirst(scrutin.type.libelle)} variant="secondary" />}
                    <BadgeLib text={`${scrutin.legislature}e législature`} variant="secondary" />
                    {scrutin.dossier && (
                        <Link href={dossierHref(scrutin.dossier.uid)} className="px-3 py-1 rounded-full border text-sm hover:bg-surface-3">
                            Voir le dossier du texte
                        </Link>
                    )}
                    {scrutin.amendementUid && (
                        <Link href={`/amendements/${scrutin.amendementUid}`} className="px-3 py-1 rounded-full border text-sm hover:bg-surface-3">
                            Lire l&apos;amendement
                        </Link>
                    )}
                    {scrutin.lienAN && (
                        <a
                            href={scrutin.lienAN}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1 rounded-full border text-sm hover:bg-surface-3"
                        >
                            Sur le site de l&apos;Assemblée ↗
                        </a>
                    )}
                </div>

                {scrutin.typeMajorite && (
                    <p className="text-sm text-subtitle-accent">{scrutin.typeMajorite}</p>
                )}
            </div>
        </div>
    );
};
