"use client";

import React from "react";
import { PhotoDepute } from "@/app/(ui)/components/deputes/photo-depute";
import { getCanonicalGroupTheme, getGroupFullLabel } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";

type OrateurProps = {
    nom: string;
    photo: string | null;
    groupeCode?: string | null;
};

function Portrait({ nom, photo }: Readonly<OrateurProps>) {
    return (
        <span className="orateur__portrait">
            <PhotoDepute src={photo} nom={nom} alt="" />
        </span>
    );
}

/** Portrait, nom et groupe d'un orateur ou de l'auteur d'une question. */
export function Orateur({ nom, photo, groupeCode }: Readonly<OrateurProps>) {
    return (
        <span className="orateur">
            <Portrait nom={nom} photo={photo} />
            <span className="orateur__identite">
                <span className="orateur__nom">{nom}</span>
                {groupeCode && (
                    <span className="orateur__groupe" style={{ "--groupe-color": getCanonicalGroupTheme(groupeCode).chart } as React.CSSProperties}>
                        {getGroupFullLabel(groupeCode)}
                    </span>
                )}
            </span>
        </span>
    );
}

/** Les portraits des principaux orateurs d'un débat, côte à côte. */
export function PileOrateurs({ orateurs }: Readonly<{ orateurs: (OrateurProps & { uid: string })[] }>) {
    return (
        <span className="orateur-pile" role="img" aria-label={`Principaux orateurs : ${orateurs.map((o) => o.nom).join(", ")}`}>
            {orateurs.map((o) => (
                <span key={o.uid} title={o.nom}>
                    <Portrait nom={o.nom} photo={o.photo} />
                </span>
            ))}
        </span>
    );
}
