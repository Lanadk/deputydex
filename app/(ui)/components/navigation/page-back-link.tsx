"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { BackLinkLib } from "@/app/(ui)/component-library/atoms/back-link/back-link-lib";
import { getBackTarget } from "@/app/(ui)/components/navigation/back-navigation";
import { usePreviousPath } from "@/app/(ui)/components/navigation/navigation-history-provider";

interface Props {
    pathname: string;
    className?: string;
}

function BackNavigation({ pathname, className }: Props) {
    const router = useRouter();
    const previousPath = usePreviousPath();
    const target = getBackTarget(pathname, previousPath);
    if (!target) return null;

    const goBack = (e: React.MouseEvent) => {
        // Ctrl, Cmd ou Maj + clic : le navigateur ouvre le lien ailleurs.
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        // router.back() rend aussi le défilement et les filtres de la page quittée.
        if (target.href === previousPath) router.back();
        else router.push(target.href);
    };

    return <BackLinkLib href={target.href} label={target.label} onClick={goBack} className={className} />;
}

/** Retour de la page courante, rien sur les pages du menu. */
export function PageBackLink({ className }: { className?: string }) {
    const pathname = usePathname();
    return <BackNavigation pathname={pathname} className={className} />;
}