/** Adresse d'une intervention. Le moteur de recherche ne connaît que sa séance, qui n'a pas de page. */
export const interventionPath = (id: string) => `/debats/intervention/${encodeURIComponent(id)}`;
