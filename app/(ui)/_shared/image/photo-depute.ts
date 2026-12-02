/**
 * Dimensions des photos de députés (`public/tribun/<legislature>/photos_deputes_nobg/`).
 * Passées à `next/image` : elles réservent la place de la photo avant son arrivée, et
 * l'optimiseur ne l'agrandit jamais au-delà de sa taille d'origine.
 */
export const PHOTO_DEPUTE = { width: 150, height: 192 } as const;
