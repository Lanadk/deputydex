"use client"

import { ExpandableCardItem, ExpandableCardLib } from "@/app/(ui)/component-library/molecules/expandable-card/expandable-card-lib";

const DEMO_ITEMS: ExpandableCardItem[] = [
    {
        id: "am-12",
        label: "n° I-12",
        group: "Projet de loi n° 324 · 1ère lecture AN",
        context: "Article 3",
        status: "Adopté",
        tone: "success",
        date: "15/10/2024",
        summary: "Cette proposition vise à relever le plafond prévu à l'article 3.",
        href: "https://example.com/",
    },
    {
        id: "am-40",
        label: "n° I-40",
        group: "Projet de loi n° 512 · Nouvelle lecture AN",
        context: "Après l'article 5",
        status: "Rejeté",
        date: "16/10/2024",
        summary: "Proposition sur le financement des équipes.",
    },
    {
        id: "am-41",
        label: "Long texte replié",
        summary: "Premier paragraphe.\nDeuxième paragraphe.\nTroisième paragraphe.\n" + "La suite s'affiche avec « Lire la suite ». ".repeat(8),
        expandableSummary: true,
    },
];

const delay = <T,>(value: T, ms = 600) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

export const EXPANDABLE_CARD_CODE_DEFAULT = `<ExpandableCardLib
  title="Projet de loi de finances pour 2025"
  href="https://example.com/projets/42"
  subtitle="Projet de loi de finances de l'année"
  badges={["Rapporteur pour avis · 1ère lecture AN"]}
  stats={[
    { label: "déposés", value: 65 },
    { label: "adoptés", value: 15 },
    { label: "co-signés", value: 2375 },
  ]}
  itemsLabel="Propositions déposées"
  // Les éléments consécutifs de même \`group\` sont réunis sous un titre (ici : un par texte)
  loadItems={() => gateway.getItems()}
/>`;

export const EXPANDABLE_CARD_CODE_EMPTY = `<ExpandableCardLib
  title="Proposition de loi visant à …"
  stats={[{ label: "co-signés", value: 12 }]}
  itemsLabel="Propositions déposées"
  emptyLabel="Aucune proposition déposée sur ce projet."
  loadItems={async () => []}
/>`;

export const EXPANDABLE_CARD_CODE_ERROR = `<ExpandableCardLib
  title="Dossier indisponible"
  itemsLabel="Propositions déposées"
  loadItems={() => Promise.reject(new Error("réseau"))}
/>`;

export const getExpandableCardSections = () => [
    {
        title: "Par défaut (détail chargé au dépliage, groupé par texte)",
        code: EXPANDABLE_CARD_CODE_DEFAULT,
        component: (
            <ExpandableCardLib
                title="Projet de loi de finances pour 2025"
                href="https://example.com/"
                subtitle="Projet de loi de finances de l'année"
                badges={["Rapporteur pour avis · 1ère lecture AN"]}
                stats={[
                    { label: "déposés", value: 65 },
                    { label: "adoptés", value: 15 },
                    { label: "co-signés", value: 2375 },
                ]}
                itemsLabel="Propositions déposées"
                loadItems={() => delay(DEMO_ITEMS)}
            />
        ),
    },
    {
        title: "Détail vide",
        code: EXPANDABLE_CARD_CODE_EMPTY,
        component: (
            <ExpandableCardLib
                title="Proposition de loi visant à …"
                stats={[{ label: "co-signés", value: 12 }]}
                itemsLabel="Propositions déposées"
                emptyLabel="Aucune proposition déposée sur ce projet."
                loadItems={() => delay<ExpandableCardItem[]>([])}
            />
        ),
    },
    {
        title: "Erreur de chargement",
        code: EXPANDABLE_CARD_CODE_ERROR,
        component: (
            <ExpandableCardLib
                title="Dossier indisponible"
                itemsLabel="Propositions déposées"
                loadItems={() => delay(null).then(() => Promise.reject(new Error("réseau")))}
            />
        ),
    },
];
