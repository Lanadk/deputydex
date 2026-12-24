"use client";

import React from "react";
import { QuizLib } from "@/app/(ui)/component-library/molecules/quiz/quiz-lib";

export const QUIZ_CODE = `<QuizLib options={options} questions={questions} />`;

const OPTIONS = [{ id: "vrai", label: "Vrai" }, { id: "faux", label: "Faux" }];
const QUESTIONS = [
    { id: "1", statement: "Un triangle a trois côtés.", answerId: "vrai", explanation: <p>C&apos;est sa définition.</p> },
    { id: "2", statement: "Un carré a cinq côtés.", answerId: "faux", explanation: <p>Il en a quatre.</p> },
];

export const getQuizSections = () => [{ title: "Vrai ou faux", code: QUIZ_CODE, component: <QuizLib options={OPTIONS} questions={QUESTIONS} /> }];
