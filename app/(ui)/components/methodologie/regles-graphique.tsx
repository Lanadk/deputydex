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

function Detail({ regle }: Readonly<{ regle: MethodologieFiche }>) {
    return (
        <div className="flex flex-col gap-4 pt-3">
            {regle.regles && <Niveau titre="Les règles"><Liste items={regle.regles} /></Niveau>}
            {regle.justification && <Niveau titre="Pourquoi ce choix"><p className="text-sm">{regle.justification}</p></Niveau>}
            {regle.limites && <Niveau titre="Limites"><Liste items={regle.limites} /></Niveau>}
            {regle.formules && (
                <Niveau titre="Pour auditer : formules exactes">
                    <div className="flex flex-col gap-2">
                        {regle.formules.map((formule) => <FormulaLib key={formule.label} {...formule} />)}
                    </div>
                </Niveau>
            )}
            {regle.technique && (
                <Niveau titre="Pour auditer : le code SQL">
                    <ul className="space-y-1 text-sm font-mono">
                        {regle.technique.map((chemin) => <li key={chemin}><Lien href={`${SQL_BASE}${chemin}`}>{chemin}</Lien></li>)}
                    </ul>
                </Niveau>
            )}
            {regle.sources && (
                <Niveau titre="Sources">
                    <ul className="list-disc pl-5 space-y-1 text-sm">
                        {regle.sources.map((source) => (
                            <li key={source.label}>{source.href ? <Lien href={source.href}>{source.label}</Lien> : source.label}</li>
                        ))}
                    </ul>
                </Niveau>
            )}
        </div>
    );
}

const aUnDetail = (regle: MethodologieFiche) => Boolean(regle.regles || regle.justification || regle.limites || regle.formules || regle.technique || regle.sources);

/** Le rappel des règles d'un graphique : l'essentiel visible, le détail à la demande. */
export function ReglesGraphique({ regles }: Readonly<{ regles: MethodologieFiche[] }>) {
    return (
        <ul className="grid items-start gap-4 lg:grid-cols-2">
            {regles.map((regle) => (
                <li key={regle.id} className="flex flex-col gap-2 rounded-lg border border-main bg-surface-2 p-5">
                    <h3 className="text-base font-semibold leading-snug">{regle.title}</h3>
                    <p className="text-sm leading-relaxed">{regle.resume}</p>
                    {aUnDetail(regle) && (
                        <details className="group">
                            <summary className="cursor-pointer list-none text-xs font-medium text-accent">
                                <span className="group-open:hidden">Le détail +</span>
                                <span className="hidden group-open:inline">Masquer le détail −</span>
                            </summary>
                            <Detail regle={regle} />
                        </details>
                    )}
                </li>
            ))}
        </ul>
    );
}
