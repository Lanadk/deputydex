"use client";

import React, { useRef } from "react";
import { MatchNavigatorLib } from "@/app/(ui)/component-library/molecules/match-navigator/match-navigator-lib";

function Demo() {
    const zone = useRef<HTMLDivElement>(null);
    return (
        <div ref={zone}>
            <p>Un <mark>mot</mark> ici, le même <mark>mot</mark> là.</p>
            <MatchNavigatorLib targetRef={zone} query="mot" />
        </div>
    );
}

export const getMatchNavigatorSections = () => [
    {
        title: "Parcourir les occurrences",
        code: `<MatchNavigatorLib targetRef={zone} query={mot} />`,
        component: <Demo />,
    },
];
