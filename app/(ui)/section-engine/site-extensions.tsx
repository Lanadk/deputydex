"use client";

import { measureSection } from "@/app/(ui)/_shared/dev-perf/dev-perf.client";
import { DevPerfProfiler } from "@/app/(ui)/_shared/dev-perf/dev-perf-profiler";
import type { GraphiqueId } from "@/app/(ui)/components/methodologie/explication.types";
import { useLienDuBloc } from "@/app/(ui)/components/methodologie/lien-du-bloc";
import type { EngineExtensions } from "@/app/(ui)/section-engine/core/engine-extensions.types";

declare module "@/app/(ui)/section-engine/core/section-block.types" {
    interface EngineRegister {
        /** `comprendre` n'accepte que les graphiques qui ont une page de méthodologie. */
        explicationId: GraphiqueId;
    }
}

/** Ce que le site branche sur le moteur : outil de perf (dev seulement) et liens de méthodologie. */
export const SITE_EXTENSIONS: EngineExtensions = {
    measureSection,
    BlockProfiler: DevPerfProfiler,
    useBlockLink: useLienDuBloc,
};
