import React from "react";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";
import { TONE_STYLES, type LanaTone } from "@/app/(ui)/component-library/_core/utils/tones";

export interface TileGridItem {
    tone: LanaTone;
    /** Nom de l'état, repris dans la clé avec le nombre de cases qui le portent. */
    name: string;
    /** Court repère écrit dans la case. */
    mark?: string;
}

export interface TileGridLibProps {
    items: TileGridItem[];
    columns?: 10 | 20;
    className?: string;
}

const COLUMNS = { 10: "grid-cols-10", 20: "grid-cols-[repeat(20,minmax(0,1fr))]" };

function Tile({ tone, className, children }: Readonly<{ tone: LanaTone; className: string; children?: React.ReactNode }>) {
    return (
        <span data-tone={tone} className={cn("flex shrink-0 items-center justify-center rounded border transition-all duration-500", tone === "strong" && "text-[var(--lana-background)]", className)} style={TONE_STYLES[tone]}>
            {children}
        </span>
    );
}

export function TileGridLib({ items, columns = 10, className }: Readonly<TileGridLibProps>) {
    const key = new Map<string, TileGridItem & { count: number }>();
    for (const item of items) {
        const id = `${item.tone}|${item.name}`;
        key.set(id, { ...item, count: (key.get(id)?.count ?? 0) + 1 });
    }
    return (
        <div className={cn("flex flex-col gap-3", className)}>
            <div aria-hidden="true" className={cn("grid gap-1.5", COLUMNS[columns])}>
                {items.map((item, i) => <Tile key={i} tone={item.tone} className="aspect-square text-[10px] font-bold">{item.mark}</Tile>)}
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {[...key].map(([id, { tone, name, count }]) => (
                    <li key={id} className="flex items-center gap-1.5">
                        <Tile tone={tone} className="h-3.5 w-3.5" />
                        <span><strong className="tabular-nums">{count}</strong> {name}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
