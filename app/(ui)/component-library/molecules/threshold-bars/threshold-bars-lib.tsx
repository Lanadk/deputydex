import React from "react";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";
import { TONE_STYLES, type LanaTone } from "@/app/(ui)/component-library/_core/utils/tones";

export interface ThresholdBar {
    name: string;
    value: number;
    tone: LanaTone;
    /** Texte affiché à la place de la valeur brute. */
    display?: string;
}

export interface ThresholdBarsLibProps {
    bars: ThresholdBar[];
    threshold?: { value: number; name: string };
    className?: string;
}

export function ThresholdBarsLib({ bars, threshold, className }: Readonly<ThresholdBarsLibProps>) {
    const labels = useLanaLabels().thresholdBars;
    const max = Math.max(...bars.map((bar) => bar.value), threshold?.value ?? 0, 1);
    const position = (value: number) => `${(100 * value) / max}%`;
    return (
        <ul className={cn("flex flex-col gap-2", className)}>
            {bars.map((bar) => (
                <li key={bar.name} className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)_auto] items-center gap-2 text-xs">
                    <span className="truncate">{bar.name}</span>
                    <span aria-hidden="true" className="relative h-5">
                        <span data-tone={bar.tone} className="block h-full rounded border transition-all duration-500" style={{ ...TONE_STYLES[bar.tone], width: position(bar.value) }} />
                        {threshold && <span className="absolute inset-y-0 border-l-2 border-dashed border-accent" style={{ left: position(threshold.value) }} />}
                    </span>
                    <span className="font-semibold tabular-nums">{bar.display ?? bar.value}</span>
                </li>
            ))}
            {threshold && <li className="text-xs text-subtitle-accent">{labels.threshold(threshold.name)}</li>}
        </ul>
    );
}
