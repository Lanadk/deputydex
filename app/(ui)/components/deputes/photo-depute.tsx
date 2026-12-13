"use client";

import React, { useState } from "react";
import Image from "next/image";
import { PHOTO_DEPUTE } from "@/app/(ui)/_shared/image/photo-depute";
import { initiales } from "@/app/_shared/utils/string";

type PhotoDeputeProps = {
    src: string | null | undefined;
    /** Nom complet : texte alternatif par défaut, et source des initiales. */
    nom: string;
    /** "" pour une photo décorative (le nom est écrit à côté). */
    alt?: string;
    className?: string;
    /** Remplit son conteneur (positionné) au lieu des dimensions d'origine. */
    fill?: boolean;
    sizes?: string;
    priority?: boolean;
};

/**
 * Photo d'un député, ou ses initiales quand il n'en a pas ou qu'elle ne se charge
 * pas. Les initiales occupent tout le conteneur, à une taille proportionnelle à
 * lui, dans la couleur de texte héritée.
 */
export function PhotoDepute({ src, nom, alt = nom, className, fill = false, sizes, priority = false }: PhotoDeputeProps) {
    const [srcEnErreur, setSrcEnErreur] = useState<string | null>(null);

    if (!src || src === srcEnErreur) {
        const decorative = alt === "";
        return (
            <span
                className="photo-depute-initiales"
                role={decorative ? undefined : "img"}
                aria-label={decorative ? undefined : alt}
                aria-hidden={decorative || undefined}
            >
                <span>{initiales(nom)}</span>
            </span>
        );
    }

    return (
        <Image
            src={src}
            alt={alt}
            {...(fill ? { fill: true, sizes } : PHOTO_DEPUTE)}
            fetchPriority={priority ? "high" : undefined}
            loading={priority ? "eager" : undefined}
            className={className}
            onError={() => setSrcEnErreur(src)}
        />
    );
}