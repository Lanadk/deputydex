import { LegislatureSelector } from "@/app/(ui)/components/legislatures/legislature-selector";

export default function DeputedexLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <LegislatureSelector />
            {children}
        </>
    );
}
