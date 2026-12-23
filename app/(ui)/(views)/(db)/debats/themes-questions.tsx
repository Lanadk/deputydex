"use client";

import React, { useState } from "react";
import Link from "next/link";
import { InputLib } from "@/app/(ui)/component-library/molecules/input/input-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { questionsGateway } from "@/app/(ui)/gateways/questions/questions.gateway";
import { capitalizeFirst, normalizeForSearch } from "@/app/_shared/utils/string";
import type { TypeQuestion } from "@/app/domains/questions/question-type";

const PREMIERS = 24;

/** Les thèmes d'un type de question, du plus interrogé au moins interrogé : on en choisit un. */
export function ThemesQuestions({ legislature, type }: Readonly<{ legislature: number; type: TypeQuestion }>) {
    const [search, setSearch] = useState("");
    const [tous, setTous] = useState(false);
    const { data, error, retry } = useAsyncData(
        () => questionsGateway.getThemesQuestions(legislature, type),
        `${legislature}|${type}`
    );

    if (error) return <ErrorStateLib onRetry={retry} />;
    if (!data) return <p className="expandable-card-list__empty">Chargement…</p>;

    const needle = normalizeForSearch(search);
    const trouves = needle ? data.filter((t) => normalizeForSearch(t.theme).includes(needle)) : data;
    const affiches = tous || needle ? trouves : trouves.slice(0, PREMIERS);

    return (
        <div className="flex flex-col gap-3">
            <InputLib label={`Choisis un thème (${data.length})`} placeholder="Santé, logement, agriculture…" value={search} onChange={setSearch} />
            {trouves.length === 0 && <p className="expandable-card-list__empty">Aucun thème ne correspond.</p>}
            <ul className="themes-grille">
                {affiches.map((t) => (
                    <li key={t.theme}>
                        <Link href={`?theme=${encodeURIComponent(t.theme)}`} className="themes-grille__tuile">
                            <span className="themes-grille__nom">{capitalizeFirst(t.theme)}</span>
                            <span className="themes-grille__nombre">{t.questions} question{t.questions > 1 ? "s" : ""}</span>
                        </Link>
                    </li>
                ))}
            </ul>
            {affiches.length < trouves.length && (
                <button type="button" className="themes-grille__tous" onClick={() => setTous(true)}>
                    Voir les {trouves.length} thèmes
                </button>
            )}
        </div>
    );
}
