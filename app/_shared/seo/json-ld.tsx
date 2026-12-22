import { SITE_URL } from "@/app/_shared/seo/seo.config";

type JsonLdObject = Record<string, unknown>;

/** `<` échappé : une valeur contenant `</script>` ne peut pas fermer la balise. */
function serializeJsonLd(data: JsonLdObject): string {
    return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Données structurées schema.org d'une page, rendues côté serveur dans le HTML initial. */
export function JsonLd({ data }: { data: JsonLdObject }) {
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}

export type BreadcrumbItem = { name: string; path: string };

/** Liste (`ItemList`) de pages du site : chaque entrée pointe vers sa propre page. */
export function buildItemListJsonLd(name: string, items: BreadcrumbItem[]): JsonLdObject {
    return {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name,
        numberOfItems: items.length,
        itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            url: `${SITE_URL}${item.path}`,
        })),
    };
}

/** Fil d'Ariane (`BreadcrumbList`) : affiche le chemin de la page dans les résultats Google. */
export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]): JsonLdObject {
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: `${SITE_URL}${item.path}`,
        })),
    };
}
