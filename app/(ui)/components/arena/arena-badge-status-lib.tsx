import React from "react";
import { ArenaBadgeProgressBarLib } from "@/app/(ui)/components/arena/arena-badge-progress-bar-lib";

export type ArenaBadgeStatusLibProps = {
    locked?: boolean;
    /** Date d'obtention déjà formatée (ex. « 12 mars 2025 ») ; ignorée si `locked` */
    earnedOn?: string;
    /** Nombre d'obtentions ; ignoré si `locked` */
    times?: number;
    /** Chaque obtention, une ligne chacune ; remplace la date de la première. Ignoré avec `locked` */
    history?: string[];
    /** Où en est un badge déjà obtenu (cumul, dernière mesure) ; ignoré avec `locked` */
    detail?: string;
    /** Où l'on en est d'un badge pas encore obtenu : texte et part du chemin (0 à 1) ; ignoré sans `locked` */
    progress?: { label: string; ratio: number };
};

/** État d'un badge d'arène : obtenu (quand, combien de fois) ou pas encore, avec son avancement. */
export function ArenaBadgeStatusLib({ locked, earnedOn, times = 1, history, detail, progress }: ArenaBadgeStatusLibProps) {
    const date = earnedOn && !history ? earnedOn : undefined;
    const status = locked
        ? "Pas encore obtenu"
        : times > 1
            ? `Obtenu ${times} fois${date ? `, la première le ${date}` : ""}`
            : date ? `Obtenu le ${date}` : "Obtenu";

    return (
        <>
            <span className={`arena-badge-tooltip-lib__status${locked ? " arena-badge-tooltip-lib__status--locked" : ""}`}>
                {status}
            </span>
            {!locked && history?.map((obtention) => <span key={obtention}>{obtention}</span>)}
            {!locked && detail && <span>{detail}</span>}
            {locked && progress && (
                <span className="arena-badge-tooltip-lib__progress">
                    <span>{progress.label}</span>
                    <ArenaBadgeProgressBarLib ratio={progress.ratio} />
                </span>
            )}
        </>
    );
}
