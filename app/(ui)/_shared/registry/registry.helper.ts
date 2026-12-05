/**
 * Entrée d'un registry indexé par id : la config sans son `id`, qui est la clé.
 * Distributive, pour garder les propriétés propres à chaque variante d'une union
 * (ex. `variant`, absent d'un nuage de points).
 */
export type RegistryEntry<T> = T extends unknown ? Omit<T, "id"> : never;

/**
 * Accès typé à un registry indexé par id : l'id doit être une clé du registry,
 * et la config rendue garde son id et son `displayType` littéraux (ce qui permet
 * à `defineSection` de vérifier la donnée de chaque bloc).
 */
export function makeRegistryHelper<TRegistry extends Record<string, object>>(
    registry: TRegistry,
    registryName: string,
) {
    return <Id extends keyof TRegistry & string>(id: Id): TRegistry[Id] & { id: Id } => {
        if (!Object.hasOwn(registry, id)) {
            const available = Object.keys(registry).map((key) => `"${key}"`).join(", ");
            throw new Error(
                `[${registryName}] Entrée introuvable : "${id}".\n` +
                `Ids disponibles : ${available || "(registre vide)"}`,
            );
        }
        return { ...registry[id], id };
    };
}
