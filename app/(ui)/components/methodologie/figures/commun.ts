import type { TileGridItem } from "@/app/(ui)/component-library/molecules/tile-grid/tile-grid-lib";
import type { VueFigure } from "@/app/(ui)/components/methodologie/explication.types";

export type Figure<T extends VueFigure["type"]> = Extract<VueFigure, { type: T }>;
export type Case = TileGridItem;

export const part = (n: number, total: number) => Math.round((100 * n) / total);
