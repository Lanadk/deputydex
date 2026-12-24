import React from "react";
import { Check, X } from "lucide-react";
import { CopierBouton } from "@/app/(ui)/(views)/methodologie/copier-bouton";
import type { PhrasePresse } from "@/app/(ui)/(views)/methodologie/methodologie.types";

/** « Ce qu'on peut écrire » : chaque tournure trompeuse face à sa version juste. */
export function PhrasesPresse({ phrases }: Readonly<{ phrases: PhrasePresse[] }>) {
    return (
        <ul className="flex flex-col gap-3">
            {phrases.map((phrase) => (
                <li key={phrase.juste} className="grid gap-px overflow-hidden rounded-lg border border-main sm:grid-cols-2">
                    <div className="flex gap-2 bg-surface-2 p-3">
                        <X aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--ui-danger)" }} />
                        <p className="text-sm text-subtitle-accent"><span className="sr-only">À éviter : </span>{phrase.aEviter}</p>
                    </div>
                    <div className="flex gap-2 bg-surface-1 p-3">
                        <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--ui-success)" }} />
                        <div className="flex flex-col items-start gap-2">
                            <p className="text-sm"><span className="sr-only">Juste : </span>{phrase.juste}</p>
                            <CopierBouton texte={phrase.juste} />
                        </div>
                    </div>
                </li>
            ))}
        </ul>
    );
}
