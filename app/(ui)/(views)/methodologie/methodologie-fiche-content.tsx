import React from "react";
import { FormulaLib } from "@/app/(ui)/component-library/molecules/formula/formula-lib";
import type { MethodologieFiche } from "@/app/(ui)/(views)/methodologie/methodologie.types";

const SQL_BASE = "https://github.com/Lanadk/deputydex-data/blob/master/src/sql/scripts/";

function Niveau({ titre, children }: Readonly<{ titre: string; children: React.ReactNode }>) {
    return (
        <div className="flex flex-col gap-1">
            <div className="text-xs font-semibold uppercase tracking-wide text-subtitle-accent">{titre}</div>
            {children}
        </div>
    );
}

function Liste({ items }: Readonly<{ items: string[] }>) {
    return (
        <ul className="list-disc pl-5 space-y-1 text-sm">
            {items.map((item) => <li key={item}>{item}</li>)}
        </ul>
    );
}

function Lien({ href, children }: Readonly<{ href: string; children: React.ReactNode }>) {
    const externe = href.startsWith("http");
    return (
        <a href={href} target={externe ? "_blank" : undefined} rel={externe ? "noopener noreferrer" : undefined} className="text-accent hover:underline break-all">
            {children}
        </a>
    );
}

/** Contenu d'une fiche, du niveau le plus accessible au plus technique. */
export function MethodologieFicheContent({ fiche }: Readonly<{ fiche: MethodologieFiche }>) {
    return (
        <div className="flex flex-col gap-4 pt-1">
            <p className="text-base">{fiche.resume}</p>
            {fiche.regles && <Niveau titre="Les règles"><Liste items={fiche.regles} /></Niveau>}
            {fiche.justification && <Niveau titre="Pourquoi ce choix"><p className="text-sm">{fiche.justification}</p></Niveau>}
            {fiche.limites && <Niveau titre="Limites"><Liste items={fiche.limites} /></Niveau>}
            {fiche.formules && (
                <Niveau titre="Pour auditer : formules exactes">
                    <div className="flex flex-col gap-2">
                        {fiche.formules.map((formule) => <FormulaLib key={formule.label} {...formule} />)}
                    </div>
                </Niveau>
            )}
            {fiche.technique && (
                <Niveau titre="Pour auditer : le code SQL">
                    <ul className="space-y-1 text-sm font-mono">
                        {fiche.technique.map((chemin) => <li key={chemin}><Lien href={`${SQL_BASE}${chemin}`}>{chemin}</Lien></li>)}
                    </ul>
                </Niveau>
            )}
            {fiche.sources && (
                <Niveau titre="Sources">
                    <ul className="list-disc pl-5 space-y-1 text-sm">
                        {fiche.sources.map((source) => (
                            <li key={source.label}>{source.href ? <Lien href={source.href}>{source.label}</Lien> : source.label}</li>
                        ))}
                    </ul>
                </Niveau>
            )}
        </div>
    );
}
