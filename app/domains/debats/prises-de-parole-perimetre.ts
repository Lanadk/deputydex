import type { TypeDebat } from "@/app/domains/debats/type-debat";

/** `scope_id` des vues de prises de parole pour toute la législature. */
export const PERIMETRE_LEGISLATURE = "legislature";

/** `scope_id` des débats d'un type sur la législature. */
export const perimetreType = (type: TypeDebat) => `type:${type}`;

/** `scope_id` de la séance d'un débat : son identifiant sans le numéro du point de l'ordre du jour. */
export const perimetreSeance = (debatId: string) => debatId.replace(/-[^-]*$/, "");
