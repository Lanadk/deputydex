/** Params passés aux sections d'un thème par la page (`theme-page-client.tsx`), qui ne les monte qu'une fois la législature connue. */
export type ThemeParams = {
    legislature: number;
    /** Filtre du thème « La parole en séance » ; absent : tous les débats. */
    typeDebat?: string;
};
