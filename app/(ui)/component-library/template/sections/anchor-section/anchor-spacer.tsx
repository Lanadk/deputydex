"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnchorSection } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";

/**
 * Place vide sous le contenu, juste assez pour que la dernière entrée du
 * sommaire puisse arriver en haut de l'écran comme les autres.
 */
export function AnchorSpacer({ sections }: { sections: AnchorSection[] }) {
    const spacer = useRef<HTMLDivElement>(null);
    const [height, setHeight] = useState(0);

    useEffect(() => {
        const last = sections.at(-1);
        const id = last?.children?.at(-1)?.id ?? last?.id;
        const measure = () => {
            const target = id ? document.getElementById(id) : null;
            if (!target || !spacer.current) return;
            const line = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
            const below = document.documentElement.scrollHeight - spacer.current.offsetHeight
                - (target.getBoundingClientRect().top + window.scrollY);
            setHeight(Math.max(0, Math.ceil(window.innerHeight - line - below)));
        };
        measure();
        // Le contenu grandit quand les données arrivent.
        const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
        resize?.observe(document.body);
        window.addEventListener("resize", measure);
        return () => {
            resize?.disconnect();
            window.removeEventListener("resize", measure);
        };
    }, [sections]);

    return <div ref={spacer} aria-hidden="true" style={{ height }} />;
}
