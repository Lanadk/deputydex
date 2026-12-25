import React from "react";
import { InputLib } from "@/app/(ui)/component-library/molecules/input/input-lib";
import type { MethodologieTheme } from "@/app/(ui)/components/methodologie/methodologie.types";

export function Recherche({ valeur, onChange, themes }: Readonly<{ valeur: string; onChange: (valeur: string) => void; themes: MethodologieTheme[] }>) {
    return (
        <div className="flex flex-col gap-4 border-t border-main pt-10">
            <InputLib type="search" value={valeur} onChange={onChange} placeholder="Rechercher : présence, vote, retenue…" ariaLabel="Rechercher une méthodologie" className="w-full max-w-xl" />
            <nav aria-label="Thèmes">
                <ul className="flex flex-wrap gap-2">
                    {themes.map((theme) => (
                        <li key={theme.id}>
                            <a href={`#${theme.id}`} className="flex items-center gap-2 rounded-full border border-main bg-surface-2 px-4 py-2 text-sm font-medium hover:bg-surface-3">
                                <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: `var(${theme.couleur})` }} />
                                {theme.title}
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>
        </div>
    );
}
