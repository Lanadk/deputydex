import { ArenaBadgeCaseCardItem } from "@/app/(ui)/component-library/template/sections/block-section/card-config.types";

// Badges d'arène du député : APERÇU. Badges, règles et dates fictifs, pour
// voir l'étui sur la fiche ; les vrais succès seront calculés dans
// deputydex-data (une vue par législature) puis lus ici, sans changer la forme.

const BADGES_APERCU: ArenaBadgeCaseCardItem[] = [
    { id: "pilier", variant: "hemicycle", label: "Pilier de l'hémicycle", description: "Parmi les députés qui participent le plus aux scrutins publics de la législature.", earnedOn: "3 octobre 2024" },
    { id: "frondeur", variant: "eclair", label: "Frondeur", description: "A voté contre la position majoritaire de son groupe sur au moins 50 scrutins.", earnedOn: "12 mars 2025" },
    { id: "fidele", variant: "bouclier", label: "Fidèle au groupe", description: "A suivi la position majoritaire de son groupe dans 99 % de ses votes.", locked: true },
    { id: "voix-decisive", variant: "etoile", label: "Voix décisive", description: "A voté sur un scrutin tranché à moins de 5 voix d'écart, du côté du résultat.", locked: true },
    { id: "plume", variant: "feuille", label: "Plume législative", description: "A déposé plus de 100 amendements.", earnedOn: "28 janvier 2025" },
    { id: "veteran", variant: "octogone", label: "Vétéran", description: "A siégé dans au moins 3 législatures.", locked: true },
    { id: "rouage", variant: "engrenage", label: "Rouage", description: "A contribué à 10 dossiers ou plus (auteur, rapporteur…).", earnedOn: "18 juillet 2024" },
    { id: "noctambule", variant: "lune", label: "Noctambule", description: "A voté lors de 20 scrutins tenus après minuit.", locked: true },
    { id: "rapporteur", variant: "cristal", label: "Rapporteur", description: "A été rapporteur d'un texte adopté définitivement.", earnedOn: "9 juin 2025" },
    { id: "tribun", variant: "micro", label: "Tribun", description: "Parmi les 10 % de députés qui prennent le plus la parole en séance sur la législature.", earnedOn: "2 avril 2025" },
    { id: "interpellateur", variant: "bulle", label: "Interpellateur", description: "Parmi les 10 % de députés qui interrompent le plus les débats en séance sur la législature.", locked: true },
];

/** Étui du député, en aperçu (données fictives). */
export function badgesDeputeApercu(): ArenaBadgeCaseCardItem[] {
    return BADGES_APERCU;
}
