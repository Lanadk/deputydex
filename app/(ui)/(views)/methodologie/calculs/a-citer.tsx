import React from "react";
import { CopierBouton } from "@/app/(ui)/(views)/methodologie/copier-bouton";

/** Phrase prête à citer, construite avec les chiffres affichés, et datée. */
export function ACiter({ phrase, donneesAu, uid }: Readonly<{ phrase: string; donneesAu: string | null; uid: string }>) {
    const texte = donneesAu ? `${phrase} (Députédex, données au ${donneesAu}.)` : `${phrase} (Députédex.)`;
    return (
        <div className="flex flex-col items-start gap-2 rounded-lg border border-main bg-surface-2 p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-subtitle-accent">À citer</div>
            <p className="text-sm">{texte}</p>
            <div className="flex flex-wrap items-center gap-3">
                <CopierBouton texte={texte} />
                <a href={`/deputes/${uid}`} className="text-sm text-accent hover:underline">Voir la fiche du député</a>
            </div>
        </div>
    );
}
