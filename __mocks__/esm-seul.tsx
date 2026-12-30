import React from "react";

// Doublure des paquets publiés en modules ES seulement, que lana-ui charge avec tous ses
// composants : Jest ne sait pas les lire. Le code est rendu en texte, le calendrier est vide.
export const PrismAsyncLight = ({ children }: { children?: React.ReactNode }) => <pre>{children}</pre>;
export const ActivityCalendar = () => null;
