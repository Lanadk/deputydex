"use client";

import React, { useState } from "react";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";

export interface QuizQuestion {
    id: string;
    statement: string;
    /** Id de la bonne réponse, parmi `options`. */
    answerId: string;
    explanation: React.ReactNode;
}

export interface QuizLibProps {
    questions: QuizQuestion[];
    options: { id: string; label: string }[];
    /** Affiché sous le score, une fois toutes les questions répondues. */
    conclusion?: React.ReactNode;
}

/** Quiz à une question à la fois : on répond, on lit pourquoi, on passe à la suivante. */
export function QuizLib({ questions, options, conclusion }: Readonly<QuizLibProps>) {
    const [index, setIndex] = useState(0);
    const [choix, setChoix] = useState<string | null>(null);
    const [bonnes, setBonnes] = useState(0);
    const question = questions[index];

    const repondre = (id: string) => {
        setChoix(id);
        if (id === question?.answerId) setBonnes((n) => n + 1);
    };
    const suivante = () => {
        setIndex((i) => i + 1);
        setChoix(null);
    };
    const recommencer = () => {
        setIndex(0);
        setChoix(null);
        setBonnes(0);
    };

    if (!question) {
        return (
            <div className="flex flex-col gap-4">
                <p role="status" className="text-2xl font-bold">{bonnes} sur {questions.length}</p>
                {conclusion}
                <ButtonLib text="Rejouer" variant="tertiary" size="small" onClick={recommencer} className="self-start" />
            </div>
        );
    }

    const juste = choix === question.answerId;

    return (
        <div className="flex flex-col gap-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-subtitle-accent">
                Question {index + 1} sur {questions.length}
            </p>
            <p className="rounded-lg border border-main bg-surface-2 p-5 text-xl font-medium">{question.statement}</p>
            <div className="flex flex-wrap gap-3">
                {options.map((option) => (
                    <ButtonLib
                        key={option.id}
                        text={option.label}
                        variant={choix === option.id ? "primary" : "secondary"}
                        disabled={choix !== null}
                        onClick={() => repondre(option.id)}
                    />
                ))}
            </div>
            {choix !== null && (
                <div role="status" className="flex flex-col gap-3 rounded-lg border border-l-4 border-main p-4" style={{ borderLeftColor: juste ? "var(--ui-success)" : "var(--ui-danger)" }}>
                    <p className="font-bold" style={{ color: juste ? "var(--ui-success)" : "var(--ui-danger)" }}>{juste ? "Bien vu !" : "Raté."}</p>
                    {question.explanation}
                    <ButtonLib text={index + 1 < questions.length ? "Question suivante" : "Voir mon résultat"} size="small" onClick={suivante} className="self-start" />
                </div>
            )}
        </div>
    );
}
