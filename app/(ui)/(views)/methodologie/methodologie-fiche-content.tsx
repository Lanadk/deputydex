import React from "react";
import type { MethodologieFiche } from "@/app/(ui)/(views)/methodologie/methodologie.types";

function Niveau({ titre, children }: { titre: string; children: React.ReactNode }) {
    return (
        <div className="flex flex-col gap-1">
            <div className="text-xs font-semibold uppercase tracking-wide text-subtitle-accent">{titre}</div>
            {children}
        </div>
    );
}

function Liste({ items, mono = false }: { items: string[]; mono?: boolean }) {
    return (
        <ul className="list-disc pl-5 space-y-1 text-sm">
            {items.map((item) => (
                <li key={item} className={mono ? "font-mono break-all" : undefined}>{item}</li>
            ))}
        </ul>
    );
}

/** Contenu d'une fiche, du niveau le plus accessible au plus technique. Un niveau absent n'est pas affiché. */
export function MethodologieFicheContent({ fiche }: Readonly<{ fiche: MethodologieFiche }>) {
    const { technique } = fiche;
    return (
        <div className="flex flex-col gap-4 pt-1">
            {fiche.statut === "a-completer" && (
                <p className="text-sm text-subtitle-accent">Fiche à rédiger.</p>
            )}
            {fiche.resume && <Niveau titre="En bref"><p className="text-sm">{fiche.resume}</p></Niveau>}
            {fiche.formule && <Niveau titre="Formule"><p className="text-sm font-mono">{fiche.formule}</p></Niveau>}
            {fiche.regles && fiche.regles.length > 0 && <Niveau titre="Règles retenues"><Liste items={fiche.regles} /></Niveau>}
            {fiche.justification && <Niveau titre="Pourquoi ce choix"><p className="text-sm">{fiche.justification}</p></Niveau>}
            {fiche.limites && fiche.limites.length > 0 && <Niveau titre="Limites"><Liste items={fiche.limites} /></Niveau>}
            {technique?.vues && technique.vues.length > 0 && <Niveau titre="Vues SQL"><Liste items={technique.vues} mono /></Niveau>}
            {technique?.documents && technique.documents.length > 0 && <Niveau titre="Documentation technique"><Liste items={technique.documents} /></Niveau>}
            {fiche.sources && fiche.sources.length > 0 && (
                <Niveau titre="Sources">
                    <ul className="list-disc pl-5 space-y-1 text-sm">
                        {fiche.sources.map((source) => (
                            <li key={source.label}>
                                {source.href
                                    ? <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">{source.label}</a>
                                    : source.label}
                            </li>
                        ))}
                    </ul>
                </Niveau>
            )}
        </div>
    );
}
