import type React from "react";

/** État d'une case ou d'une barre : une couleur, ou des hachures pour ce qui est retiré. */
export type LanaTone = "strong" | "second" | "third" | "missing" | "neutral" | "empty" | "struck";

const mix = (color: string, part: number) => `color-mix(in srgb, var(${color}) ${part}%, transparent)`;
const solid = (color: string): React.CSSProperties => ({ backgroundColor: `var(${color})`, borderColor: `var(${color})` });

export const TONE_STYLES: Record<LanaTone, React.CSSProperties> = {
    strong: solid("--lana-chart-1"),
    second: solid("--lana-chart-2"),
    third: solid("--lana-chart-3"),
    missing: { backgroundColor: mix("--lana-chart-2", 18), borderColor: "var(--lana-chart-2)" },
    neutral: { backgroundColor: mix("--lana-chart-1", 28), borderColor: mix("--lana-chart-1", 55) },
    empty: { backgroundColor: mix("--lana-foreground", 6), borderColor: "transparent" },
    struck: {
        backgroundImage: `repeating-linear-gradient(45deg, ${mix("--lana-foreground", 38)} 0 2px, transparent 2px 6px)`,
        borderColor: mix("--lana-foreground", 38),
        borderStyle: "dashed",
    },
};
