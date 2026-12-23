import React from "react";
import { SkeletonCardsLib } from "@/app/(ui)/component-library/molecules/skeleton-cards/skeleton-cards-lib";

export const getSkeletonCardsSections = () => [
    { title: "Liste en chargement", code: `<SkeletonCardsLib count={2} />`, component: <SkeletonCardsLib count={2} /> },
];
