"use client";

import React, { useEffect, useRef } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { DEPOT_CALCULS, estFichierDuSite } from "@/app/domains/datasets/calcul-sql";
import type { EtapeCalcul } from "@/app/(ui)/components/methodologie/explication.types";

// Le code garde son thème sombre quel que soit celui du site : fond et texte viennent du thème du surligneur.
const FOND = vscDarkPlus['pre[class*="language-"]'];

const DEPOT_SITE = "https://github.com/Lanadk/deputydex/blob/main/";

/**
 * Première et dernière ligne (à partir de 1) du passage, entre ses balises. Rien
 * n'est deviné : sans une ouverture et une fermeture, une seule fois chacune, on
 * ne surligne pas.
 */
export function lignesDuPassage(sql: string, nom: string): [number, number] | null {
    const lignes = sql.split("\n").map((l) => l.trim());
    const positions = (balise: string) => lignes.flatMap((l, i) => (l === balise ? [i] : []));
    // Commentaire SQL (`--`) ou TypeScript (`//`).
    const balises = (balise: string) => [...positions(`-- ${balise}`), ...positions(`// ${balise}`)].sort((a, b) => a - b);
    const [debut, autreDebut] = balises(`[etape:${nom}]`);
    const [fin, autreFin] = balises(`[/etape:${nom}]`);
    if (debut === undefined || fin === undefined || autreDebut !== undefined || autreFin !== undefined) return null;
    return fin > debut + 1 ? [debut + 2, fin] : null;
}

/** Les lignes du passage, sans leur retrait commun : sur petit écran, chaque caractère compte. */
function extraitDuPassage(sql: string, [debut, fin]: [number, number]): string {
    const lignes = sql.split("\n").slice(debut - 1, fin);
    const retrait = Math.min(...lignes.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length));
    // Les espaces d'alignement entre deux mots ne servent plus une fois les lignes renvoyées.
    return lignes.map((l) => l.slice(retrait).trimEnd().replace(/(\S) {2,}/g, "$1 ")).join("\n");
}

/**
 * Le fichier SQL d'une étape, défilé jusqu'aux lignes surlignées. En `extrait`,
 * seul le passage est montré, renvoyé à la ligne et sans défilement à l'intérieur
 * de la page.
 */
export function PanneauSql({ code, charger, extrait = false }: Readonly<{ code: EtapeCalcul["code"]; charger: (fichier: string) => Promise<string>; extrait?: boolean }>) {
    const { fichier, passage: nom } = code;
    const { data, error, retry } = useAsyncData(() => charger(fichier).then((sql) => ({ fichier, sql })), fichier);
    const cadre = useRef<HTMLDivElement>(null);
    // La donnée précédente reste en mémoire pendant le chargement : ne jamais l'afficher sous un autre nom.
    const sql = data?.fichier === fichier ? data.sql : null;
    const passage = sql === null ? null : lignesDuPassage(sql, nom);
    const debut = passage?.[0];

    useEffect(() => {
        const boite = cadre.current;
        const ligne = boite?.querySelector<HTMLElement>(`[data-ligne="${debut}"]`);
        if (!boite || !ligne) return;
        boite.scrollTo?.({ top: boite.scrollTop + ligne.getBoundingClientRect().top - boite.getBoundingClientRect().top - 40, behavior: "smooth" });
    }, [debut, sql]);

    const langage = estFichierDuSite(fichier) ? "typescript" : "sql";

    return (
        <div className="overflow-hidden rounded-lg border border-main" style={{ background: FOND?.background, color: FOND?.color }}>
            <div className="flex items-center justify-between gap-3 border-b border-main px-3 py-2 text-xs">
                <span className="truncate font-mono">{fichier.split("/").at(-1)}</span>
                <a href={`${estFichierDuSite(fichier) ? DEPOT_SITE : DEPOT_CALCULS}${fichier}`} target="_blank" rel="noopener noreferrer" className="shrink-0 hover:underline">Ouvrir sur GitHub ↗</a>
            </div>
            {error && <div className="bg-main p-3"><ErrorStateLib message="Le code n'a pas pu être chargé." onRetry={retry} /></div>}
            {!error && sql === null && <p className={extrait ? "p-3 text-xs" : "h-80 p-3 text-xs"}>Chargement du code…</p>}
            {sql !== null && passage === null && <p className="border-b border-main px-3 py-2 text-xs text-inherit">Le passage de cette étape n&apos;est pas balisé dans ce fichier : il est affiché en entier.</p>}
            {sql !== null && extrait && passage !== null && (
                <div aria-label={`Extrait de ${fichier}, lignes ${passage[0]} à ${passage[1]}`}>
                    <p className="px-3 pt-2 text-xs text-inherit opacity-70">Lignes {passage[0]} à {passage[1]}</p>
                    <SyntaxHighlighter language={langage} style={vscDarkPlus} wrapLongLines customStyle={{ margin: 0, fontSize: "0.75rem", background: "transparent" }} codeTagProps={{ style: { whiteSpace: "pre-wrap", overflowWrap: "anywhere" } }}>
                        {extraitDuPassage(sql, passage)}
                    </SyntaxHighlighter>
                </div>
            )}
            {sql !== null && !(extrait && passage !== null) && (
                <div key={fichier} ref={cadre} tabIndex={0} aria-label={fichier} className="h-80 overflow-auto motion-safe:animate-[fadeIn_450ms_ease-out]">
                    <SyntaxHighlighter
                        language={langage}
                        style={vscDarkPlus}
                        showLineNumbers
                        wrapLines
                        lineProps={(numero: number) => {
                            const surligne = passage !== null && numero >= passage[0] && numero <= passage[1];
                            return {
                                "data-ligne": numero,
                                "data-surligne": surligne ? true : undefined,
                                style: { display: "block", background: surligne ? "color-mix(in srgb, var(--chart-3) 30%, transparent)" : undefined, opacity: passage && !surligne ? 0.5 : 1, transition: "background-color 500ms ease-out, opacity 500ms ease-out" },
                            } as React.HTMLProps<HTMLElement>;
                        }}
                        customStyle={{ margin: 0, fontSize: "0.75rem", background: "transparent", overflow: "visible" }}
                    >
                        {sql}
                    </SyntaxHighlighter>
                </div>
            )}
        </div>
    );
}
