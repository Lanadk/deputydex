"use client";

import React from "react";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export interface StepListLibProps {
    steps: { title: string; text: string }[];
    /** Étape mise en avant, à partir de 0. */
    active: number;
    /** `row` : la ligne choisie, pour l'amener à l'écran. */
    onSelect: (index: number, row: HTMLElement) => void;
    /** Zone qui contient les lignes, repérables par `data-step`. */
    listRef?: React.Ref<HTMLOListElement>;
    className?: string;
}

export function StepListLib({ steps, active, onSelect, listRef, className }: Readonly<StepListLibProps>) {
    return (
        <ol ref={listRef} className={cn("flex flex-col", className)}>
            {steps.map((step, i) => (
                <li key={step.title} data-step={i} className="min-h-64 scroll-mt-40">
                    <button
                        type="button"
                        aria-current={i === active ? "step" : undefined}
                        onClick={(e) => onSelect(i, e.currentTarget.parentElement!)}
                        className={cn(
                            "flex w-full gap-4 rounded-lg border-l-4 p-4 text-left transition-all duration-500 ease-out",
                            i === active ? "border-accent bg-surface-1" : "border-main opacity-50 hover:opacity-100",
                        )}
                    >
                        <span aria-hidden="true" className="text-3xl font-bold text-accent">{i + 1}</span>
                        <span className="flex flex-col gap-1">
                            <span className="text-lg font-semibold">{step.title}</span>
                            <span className="text-sm">{step.text}</span>
                        </span>
                    </button>
                </li>
            ))}
        </ol>
    );
}
