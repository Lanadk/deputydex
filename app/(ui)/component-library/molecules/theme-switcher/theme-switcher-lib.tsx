"use client"

import { useTheme } from 'next-themes'
import { useEffect, useId, useState, type CSSProperties } from 'react'
import type { IconType } from "react-icons"
import { FaAccessibleIcon, FaLightbulb, FaMoon } from "react-icons/fa"
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider"

type Theme = "light" | "dark" | "accessible"

const THEMES: { value: Theme; icon: IconType }[] = [
    { value: "light", icon: FaLightbulb },
    { value: "dark", icon: FaMoon },
    { value: "accessible", icon: FaAccessibleIcon },
]

export interface ThemeSwitcherLibProps {
    /** `vertical` pour une colonne étroite (ex. barre latérale repliée). */
    orientation?: "horizontal" | "vertical";
    className?: string;
}

/**
 * Change de thème sans transition : sinon chaque élément animé (bouton, tuile, et surtout les
 * graphiques MUI, qui animent `fill`) fond vers ses nouvelles couleurs à sa propre vitesse.
 * La classe `theme-switching` (feuille de l'application) coupe les transitions ; elle n'est retirée qu'après
 * un recalcul forcé des styles (`offsetHeight`) avec la classe du nouveau thème posée. Retirée
 * avant ce recalcul (au bout de quelques images, ou avec `disableTransitionOnChange` de
 * next-themes), le navigateur voit le changement de couleur avec les transitions rétablies.
 */
function switchTheme(setTheme: (theme: Theme) => void, theme: Theme) {
    const root = document.documentElement;
    const finish = () => {
        void root.offsetHeight;
        root.classList.remove("theme-switching");
    };
    root.classList.add("theme-switching");
    if (root.classList.contains(theme)) {
        setTheme(theme);
        finish();
        return;
    }
    // next-themes pose la classe du thème dans un effet, après ce gestionnaire de clic.
    // Filet : si la classe n'arrive jamais, les transitions (survols…) ne restent pas coupées.
    const fallback = setTimeout(() => {
        observer.disconnect();
        finish();
    }, 500);
    const observer = new MutationObserver(() => {
        if (!root.classList.contains(theme)) return;
        observer.disconnect();
        clearTimeout(fallback);
        finish();
    });
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    setTheme(theme);
}

/**
 * Sélecteur de thème (Light, Dark, Accessible) : trois boutons radio en icônes,
 * avec un indicateur qui glisse vers le thème choisi. Pas de panneau à ouvrir :
 * il tient dans la barre latérale, ouverte (horizontal) comme repliée (vertical).
 */
export function ThemeSwitcherLib({ orientation = "horizontal", className = "" }: ThemeSwitcherLibProps) {
    const [mounted, setMounted] = useState(false)
    const { theme, setTheme } = useTheme()
    const name = useId()
    const labels = useLanaLabels().themeSwitcher

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMounted(true)
    }, [])

    // Le thème n'est connu qu'au montage (localStorage) : rien n'est coché avant, pour un rendu serveur identique.
    const activeIndex = mounted ? THEMES.findIndex((t) => t.value === theme) : -1

    return (
        <div
            role="radiogroup"
            aria-label={labels.ariaLabel}
            aria-orientation={orientation}
            className={`theme-switch ${orientation === "vertical" ? "theme-switch--vertical" : ""} ${className}`}
        >
            {activeIndex >= 0 && (
                // Remonté au changement d'orientation, sinon il glisserait en diagonale d'un axe à l'autre.
                <span
                    key={orientation}
                    aria-hidden="true"
                    className="theme-switch__indicator"
                    style={{ "--theme-index": activeIndex } as CSSProperties}
                />
            )}
            {THEMES.map(({ value, icon: Icon }) => {
                const label = labels[value]
                return (
                <label key={value} title={label} className="theme-switch__option">
                    <input
                        type="radio"
                        name={name}
                        value={value}
                        checked={mounted && theme === value}
                        onChange={() => switchTheme(setTheme, value)}
                        className="sr-only"
                    />
                    <Icon className="w-4 h-4" aria-hidden="true" />
                    <span className="sr-only">{label}</span>
                </label>
                )
            })}
        </div>
    )
}
