import { ArenaBadgeCaseCardItem } from "@/app/(ui)/component-library/template/sections/block-section/card-config.types";

// Badges du groupe : APERÇU. Badges, règles et dates fictifs, pour voir l'étui
// sur la fiche ; les vrais succès seront calculés dans deputydex-data (une vue
// par législature) puis lus ici, sans changer la forme. Même étui que le
// député (voir deputes/[uid]/badges.ts), avec des règles de groupe.

const BADGES_APERCU: ArenaBadgeCaseCardItem[] = [
    { id: "bloc-soude", variant: "bouclier", label: "Bloc soudé", description: "Au moins 95 % des votes de ses membres suivent la position majoritaire du groupe.", earnedOn: "14 novembre 2024" },
    { id: "hemicycle-rempli", variant: "hemicycle", label: "Hémicycle rempli", description: "Parmi les groupes qui participent le plus aux scrutins publics, rapporté à leur effectif.", earnedOn: "3 octobre 2024" },
    { id: "atelier", variant: "feuille", label: "Atelier d'amendements", description: "Ses membres ont déposé plus de 5 000 amendements.", earnedOn: "21 janvier 2025" },
    { id: "faiseur-majorite", variant: "etoile", label: "Faiseur de majorité", description: "Du côté du résultat sur 10 scrutins tranchés à moins de 5 voix d'écart.", earnedOn: "6 mai 2025" },
    { id: "coalitions", variant: "engrenage", label: "Bâtisseur de coalitions", description: "A voté comme au moins trois autres groupes sur 70 % des scrutins.", earnedOn: "18 février 2025" },
    { id: "porte-voix", variant: "micro", label: "Porte-voix", description: "Parmi les groupes qui prennent le plus la parole en séance, rapporté à leur effectif.", earnedOn: "2 avril 2025" },
    { id: "loi-adoptee", variant: "cristal", label: "Loi adoptée", description: "Un texte déposé par un de ses membres a été adopté définitivement.", locked: true },
    { id: "opposition", variant: "eclair", label: "Opposition frontale", description: "A voté contre le groupe du gouvernement sur plus de la moitié des scrutins.", locked: true },
    { id: "institution", variant: "octogone", label: "Institution", description: "Présent sous le même nom dans au moins 3 législatures.", locked: true },
    { id: "veilleurs", variant: "lune", label: "Veilleurs de nuit", description: "Ses membres ont voté lors de 50 scrutins tenus après minuit.", locked: true },
    { id: "chahuteurs", variant: "bulle", label: "Chahuteurs", description: "Parmi les groupes qui interrompent le plus les débats en séance.", locked: true },
];

/** Étui du groupe, en aperçu (données fictives). */
export function badgesGroupeApercu(): ArenaBadgeCaseCardItem[] {
    return BADGES_APERCU;
}
