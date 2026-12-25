import React from "react";
import { TileGridLib } from "@/app/(ui)/component-library/molecules/tile-grid/tile-grid-lib";

const ITEMS = Array.from({ length: 20 }, (_, i) => (i % 5 === 0 ? { tone: "struck" as const, name: "retirés" } : { tone: "strong" as const, name: "comptés" }));

export const getTileGridSections = () => [
    {
        title: "Cases comptées et retirées",
        code: `<TileGridLib items={[{ tone: "strong", name: "comptés" }, { tone: "struck", name: "retirés" }]} />`,
        component: <TileGridLib items={ITEMS} />,
    },
];
