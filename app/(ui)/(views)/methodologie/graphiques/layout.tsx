import { LegislatureBar } from "@/app/(ui)/components/legislatures/legislature-bar";

/** Le retour et le sélecteur de législature, dont dépend le graphique montré. */
export default function GraphiquesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return <LegislatureBar>{children}</LegislatureBar>;
}
