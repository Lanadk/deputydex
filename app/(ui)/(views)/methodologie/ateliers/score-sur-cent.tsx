"use client";

import React, { useState } from "react";
import { RangeStepperLib } from "@/app/(ui)/component-library/molecules/range-stepper/range-stepper-lib";

const CENT = Array.from({ length: 100 }, (_, i) => i);

/** « Un score, c'est un rang » : cent députés, ceux que le score dépasse sont colorés. */
export function ScoreSurCent() {
    const [score, setScore] = useState(80);
    return (
        <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div className="flex flex-col gap-3">
                <RangeStepperLib label="Faites varier le score" value={score} onChange={setScore} max={100} valueLabel={`${score} sur 100`} />
                <p role="status" className="text-base">
                    Un score de <strong>{score}</strong> : sur 100 députés classés, ce député en devance environ <strong>{score}</strong>.
                    Ce n&apos;est pas « {score} % d&apos;activité ».
                </p>
            </div>
            <div aria-hidden="true" className="grid w-max grid-cols-10 gap-1.5 justify-self-center">
                {CENT.map((i) => (
                    <span key={i} className={`h-3.5 w-3.5 rounded-full ${i < score ? "" : "bg-surface-3 border border-main"}`} style={i < score ? { backgroundColor: "var(--accent)" } : undefined} />
                ))}
            </div>
        </div>
    );
}
