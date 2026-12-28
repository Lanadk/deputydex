import type { ReactNode } from "react";
import type { CardConfig } from "@/app/(ui)/section-engine/blocks/card/card-config.types";
import type { CardDataByType } from "@/app/(ui)/section-engine/core/define-section";

export type CardDisplayType = CardConfig["displayType"];

/** Le rendu d'un type de carte, qui reçoit la donnée vérifiée par `defineSection`. */
export type CardRenderer<TDisplay extends CardDisplayType = CardDisplayType> = (card: CardDataByType[TDisplay]) => ReactNode;

/** Le rendu de chaque type de carte. Un `displayType` sans rendu ne compile pas. */
export type CardRenderers = { [K in CardDisplayType]: CardRenderer<K> };
