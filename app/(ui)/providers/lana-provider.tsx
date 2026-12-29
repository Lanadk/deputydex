"use client";

import React from "react";
import Image from "next/image";
import { LANA_LABELS_FR, LanaUIProvider, type AvatarImageProps } from "lana-ui";

/** L'optimiseur d'images de Next refuse les SVG : servis tels quels. */
function AvatarImage(props: AvatarImageProps) {
    return <Image {...props} alt={props.alt} unoptimized={props.src.endsWith(".svg")} />;
}

/** lana-ui en français (anglais par défaut), avec les images optimisées de Next. */
export function LanaProvider({ children }: { children: React.ReactNode }) {
    return (
        <LanaUIProvider base={LANA_LABELS_FR} locale="fr-FR" imageComponent={AvatarImage}>
            {children}
        </LanaUIProvider>
    );
}
