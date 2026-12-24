"use client";

import React, { useState } from "react";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { QuizLib } from "@/app/(ui)/component-library/molecules/quiz/quiz-lib";
import { StepPathLib } from "@/app/(ui)/component-library/molecules/step-path/step-path-lib";
import { PhrasesPresse } from "@/app/(ui)/(views)/methodologie/phrases-presse";
import type { MethodologieQuestion, MethodologieTheme } from "@/app/(ui)/(views)/methodologie/methodologie.types";

const ETAPES = [
    { id: "comprendre", label: "Comprendre l'idée", titre: "En une phrase" },
    { id: "essayer", label: "Essayer la règle", titre: "" },
    { id: "calculer", label: "Voir un vrai cas", titre: "Avec les vrais chiffres d'un député" },
    { id: "verifier", label: "Tester ma lecture", titre: "Vrai ou trompeur ?" },
] as const;

type EtapeId = (typeof ETAPES)[number]["id"];

const REPONSES = [{ id: "juste", label: "On peut l'écrire" }, { id: "trompeur", label: "C'est trompeur" }];

/** Une phrase sur deux est présentée dans sa version trompeuse, pour que la réponse ne soit pas toujours la même. */
const questionsDuQuiz = (theme: MethodologieTheme) =>
    theme.phrases.map((phrase, i) => {
        const trompeuse = i % 2 === 0;
        return {
            id: phrase.juste,
            statement: trompeuse ? phrase.aEviter : phrase.juste,
            answerId: trompeuse ? "trompeur" : "juste",
            explanation: <p className="text-sm">{trompeuse ? `À écrire plutôt : ${phrase.juste}` : "La phrase dit exactement ce que mesure le chiffre."}</p>,
        };
    });

export interface ParcoursProps {
    theme: MethodologieTheme;
    questions: MethodologieQuestion[];
    atelier: { titre: string; contenu: React.ReactNode };
    calcul: React.ReactNode;
}

/** Le même chemin en quatre étapes pour chaque thème. */
export function Parcours({ theme, questions, atelier, calcul }: Readonly<ParcoursProps>) {
    const [active, setActive] = useState<EtapeId>("comprendre");
    const [vues, setVues] = useState<EtapeId[]>([]);
    const index = ETAPES.findIndex((e) => e.id === active);
    const etape = ETAPES[index] ?? ETAPES[0];
    const precedente = ETAPES[index - 1];
    const suivante = ETAPES[index + 1];

    const aller = (id: string) => {
        const cible = ETAPES.find((e) => e.id === id);
        if (!cible) return;
        setVues((v) => [...v, active]);
        setActive(cible.id);
    };

    const contenus: Record<EtapeId, React.ReactNode> = {
        comprendre: (
            <div className="flex flex-col gap-5">
                <p className="text-xl leading-relaxed">{theme.enBref}</p>
                <div className="flex flex-col gap-2">
                    <p className="text-sm font-semibold">Vous vous demandez peut-être…</p>
                    <ul className="flex flex-col gap-1 text-sm">
                        {questions.map((q) => (
                            <li key={q.ficheId}>
                                <a href={`#${q.themeId}/${q.ficheId}`} className="text-accent hover:underline">{q.question}</a>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        ),
        essayer: atelier.contenu,
        calculer: calcul,
        verifier: <QuizLib options={REPONSES} questions={questionsDuQuiz(theme)} conclusion={<PhrasesPresse phrases={theme.phrases} />} />,
    };

    return (
        <div className="flex flex-col gap-4">
            <StepPathLib steps={[...ETAPES]} activeId={active} doneIds={vues} onChange={aller} ariaLabel="Étapes du parcours" />
            <section className="chart-lib" aria-labelledby="methodologie-etape">
                <div className="chart-lib__header">
                    <h3 id="methodologie-etape" className="chart-lib__title">{etape.titre || atelier.titre}</h3>
                </div>
                <div className="chart-lib__body">{contenus[etape.id]}</div>
            </section>
            <div className="flex justify-between gap-3">
                {precedente ? <ButtonLib text={`← ${precedente.label}`} variant="tertiary" onClick={() => aller(precedente.id)} /> : <span />}
                {suivante && <ButtonLib text={`${suivante.label} →`} onClick={() => aller(suivante.id)} />}
            </div>
        </div>
    );
}
