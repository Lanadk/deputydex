import { AnchorSection } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";

/** Un onglet de TabLayout et ses sections (sous-thèmes), dans l'ordre d'affichage. */
export type TabDefinition<S extends AnchorSection = AnchorSection> = AnchorSection & { sections: S[] };

/** L'onglet de chaque section, pour ouvrir le bon onglet d'un lien vers une section. */
export const tabsBySection = (tabs: TabDefinition[]): Record<string, string> =>
    Object.fromEntries(tabs.flatMap((tab) => tab.sections.map((section) => [section.id, tab.id])));

/** Ids DOM liant un onglet à son panneau (aria-controls / aria-labelledby). */
export const tabId = (tabKey: string) => `tab-${tabKey}`;
export const tabPanelId = (tabKey: string) => `tabpanel-${tabKey}`;
