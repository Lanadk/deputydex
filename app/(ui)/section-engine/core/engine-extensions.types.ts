import type { ComponentType, ReactNode } from "react";
import type { ExplicationId } from "@/app/(ui)/section-engine/core/section-block.types";

type SectionGateway<TData> = (params: Record<string, unknown>) => Promise<TData>;

/** Ce qu'une application branche autour des sections et des blocs. Tout est facultatif : le moteur s'en passe. */
export type EngineExtensions = {
    /** Enveloppe le chargement d'une section, par exemple pour le chronométrer. */
    measureSection?: <TData>(sectionId: string, gatewayFn: SectionGateway<TData>) => SectionGateway<TData>;
    /** Enveloppe le rendu d'un bloc, par exemple pour mesurer son temps de rendu. */
    BlockProfiler?: ComponentType<{ type: string; id: string; children: ReactNode }>;
    /** Lien posé dans le coin d'un bloc (`comprendre`) ; `null` s'il n'en a pas. */
    useBlockLink?: (blockId: string, comprendre?: ExplicationId) => ReactNode;
};
