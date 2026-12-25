"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { BackLinkLib } from "@/app/(ui)/component-library/atoms/back-link/back-link-lib";
import { cibleRetour } from "@/app/(ui)/components/navigation/back-navigation";
import { usePagePrecedente } from "@/app/(ui)/components/navigation/navigation-history-provider";

interface Props {
    pathname: string;
    className?: string;
}

function Retour({ pathname, className }: Props) {
    const router = useRouter();
    const precedente = usePagePrecedente();
    const cible = cibleRetour(pathname, precedente);
    if (!cible) return null;

    const revenir = (e: React.MouseEvent) => {
        // Ctrl, Cmd ou Maj + clic : le navigateur ouvre le lien ailleurs.
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        // router.back() rend aussi le défilement et les filtres de la page quittée.
        if (cible.href === precedente) router.back();
        else router.push(cible.href);
    };

    return <BackLinkLib href={cible.href} label={cible.label} onClick={revenir} className={className} />;
}

/** Retour de la page courante, rien sur les pages du menu. */
export function PageBackLink({ className }: { className?: string }) {
    const pathname = usePathname();
    return <Retour pathname={pathname} className={className} />;
}