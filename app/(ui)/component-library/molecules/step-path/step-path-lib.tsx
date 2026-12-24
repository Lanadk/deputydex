import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export interface StepPathStep {
    id: string;
    label: string;
}

export interface StepPathLibProps {
    steps: StepPathStep[];
    activeId: string;
    /** Étapes déjà vues : cochées. */
    doneIds?: string[];
    onChange: (id: string) => void;
    ariaLabel: string;
    className?: string;
}

/** Parcours en étapes numérotées : où l'on est, ce qui est vu, ce qui reste. */
export function StepPathLib({ steps, activeId, doneIds = [], onChange, ariaLabel, className }: Readonly<StepPathLibProps>) {
    return (
        <nav aria-label={ariaLabel} className={className}>
            <ol className="grid grid-cols-2 gap-2 sm:flex">
                {steps.map((step, index) => {
                    const actif = step.id === activeId;
                    const vu = !actif && doneIds.includes(step.id);
                    return (
                        <li key={step.id} className="flex-1">
                            <button
                                type="button"
                                aria-current={actif ? "step" : undefined}
                                onClick={() => onChange(step.id)}
                                className={cn(
                                    "flex h-full w-full items-center gap-3 rounded-lg border border-b-4 p-3 text-left text-sm font-medium",
                                    actif ? "border-accent bg-surface-1" : "border-main bg-surface-2 hover:bg-surface-3",
                                )}
                            >
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-bold",
                                        actif ? "border-accent text-accent" : "border-main text-subtitle-accent",
                                    )}
                                >
                                    {vu ? <Check className="h-4 w-4" /> : index + 1}
                                </span>
                                {step.label}
                            </button>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
