import React from "react";
import { TOUS } from "@/app/(ui)/components/debats/filtres-options";
import { SelectLib } from "@/app/(ui)/component-library/molecules/select/select-lib";
import type { KeyFigureTheme } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes.registry";

/** Les filtres d'un thème, qui valent pour toutes ses sections. */
export function ThemeFiltres({ filtres, choix, onChange }: Readonly<{
    filtres: NonNullable<KeyFigureTheme["filtres"]>;
    choix: Record<string, string>;
    onChange: (choix: Record<string, string>) => void;
}>) {
    return (
        <div className="debat__outils">
            {filtres.map(({ param, label, options }) => (
                <SelectLib
                    key={param} label={label} options={options} value={choix[param] ?? TOUS}
                    onChange={(valeur) => onChange({ ...choix, [param]: valeur })}
                />
            ))}
        </div>
    );
}
