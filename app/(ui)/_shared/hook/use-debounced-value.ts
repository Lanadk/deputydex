import { useCallback, useEffect, useState } from "react";

/**
 * `value` une fois qu'elle n'a plus changé pendant `delayMs`. `flush` l'applique
 * tout de suite (ex. touche Entrée).
 */
export function useDebouncedValue<T>(value: T, delayMs: number): readonly [T, () => void] {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delayMs);
        return () => clearTimeout(timer);
    }, [value, delayMs]);

    const flush = useCallback(() => setDebounced(value), [value]);
    return [debounced, flush] as const;
}
