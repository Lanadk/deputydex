import type { PageSection } from "@/app/(ui)/section-engine";
import { PARTICIPATION_CLASSEMENT_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/participation-presence/classement.sections";
import { PARTICIPATION_EVOLUTION_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/participation-presence/evolution.sections";
import { PARTICIPATION_EVOLUTION_GROUPE_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/participation-presence/evolution-groupe.sections";

/**
 * "Participation & présence" — trois sections :
 * - le classement des groupes par assiduité sur la législature en cours
 *   (nouvelle stat catalogue `groupes.participation`, scope aggregate,
 *   source `agg_groupes_stats_participation_legislature`, OK VALIDE) ;
 * - l'évolution mensuelle du taux de participation, TOUS GROUPES ET TOUTES
 *   LÉGISLATURES CONFONDUS (réutilise `scrutins.participation`, déjà
 *   exposée pour le mode Statistiques avancées — cette stat est une moyenne
 *   globale, pas filtrée par législature ni par groupe, volontairement :
 *   elle raconte une tendance de long terme, pas un instantané, même
 *   logique que `legislatures.parite` dans `femmes-assemblee/vue-ensemble.sections.ts`) ;
 * - l'évolution mensuelle PAR GROUPE, tous superposés par défaut, chaque
 *   groupe retirable/remettable à la volée en cliquant son bouton (nouveau
 *   block `entity-chart` — voir `block-entity-chart-renderer.tsx` — un seul
 *   fetch de `groupes.participation-evolution-groupes` (scope aggregate,
 *   multi-series), filtré côté client, jamais de nouvelle requête au clic).
 *   La liste de groupes vient de `groupesGateway.getGroupesList` (PAS
 *   `getGroupesCards`) : Non inscrits et groupes à 0 membre courant INCLUS
 *   volontairement — un groupe renommé/dissous en cours de législature
 *   (ex: SOC-NUPES → SOC en 16ᵉ) a bien eu une activité de vote pendant
 *   qu'il existait, même si son effectif courant est retombé à 0.
 */
export const PARTICIPATION_PRESENCE_SECTIONS: PageSection[] = [
    PARTICIPATION_CLASSEMENT_SECTION,
    PARTICIPATION_EVOLUTION_SECTION,
    PARTICIPATION_EVOLUTION_GROUPE_SECTION,
];
