import type { CardConfig, CardDataWrapper } from "@/app/(ui)/section-engine/blocks/card/card-config.types";
import type { CardRenderer, CardRenderers } from "@/app/(ui)/section-engine/blocks/card/card-renderer.types";

type BlockCardRendererProps = {
    config: CardConfig;
    data: CardDataWrapper | null;
    loading: boolean;
    /** Le rendu de chaque type de carte, déclaré par l'application (`site-cards.tsx`). */
    renderers: CardRenderers;
};

export function BlockCardRenderer({ config, data, loading, renderers }: BlockCardRendererProps) {
    if (loading) {
        return (
            <div aria-busy="true" className="min-h-32 rounded-xl bg-surface-3 animate-pulse">
                <span className="sr-only">Chargement…</span>
            </div>
        );
    }
    if (!data) return null;

    // `defineSection` a vérifié la donnée contre le `displayType`, mais TypeScript ne relie
    // pas les deux ici : le lien est rétabli une seule fois.
    const render = renderers[config.displayType] as CardRenderer;
    return render(data);
}
