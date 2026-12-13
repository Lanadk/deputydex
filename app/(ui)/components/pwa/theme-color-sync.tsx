"use client";

import { useEffect } from "react";

/** Couleur du bandeau mobile du haut, que la barre d'état d'Android doit prolonger. */
const STATUS_BAR_TOKEN = "--surface-2";

function applyThemeColor(): void {
    const color = getComputedStyle(document.documentElement).getPropertyValue(STATUS_BAR_TOKEN).trim();
    if (!color) return;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
        meta = document.createElement("meta");
        meta.name = "theme-color";
        document.head.appendChild(meta);
    }
    meta.content = color;
}

/**
 * Fait suivre le thème (clair, sombre, accessible) à la barre d'état d'Android et à la
 * barre du navigateur. next-themes change la classe de <html> dans son propre effet,
 * après ceux de ses enfants : on observe donc la classe plutôt que `useTheme`.
 */
export function ThemeColorSync() {
    useEffect(() => {
        applyThemeColor();
        const observer = new MutationObserver(applyThemeColor);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
        return () => observer.disconnect();
    }, []);

    return null;
}
