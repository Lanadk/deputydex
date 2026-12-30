import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { debatsGateway } from "@/app/(ui)/gateways/debats/debats.gateway";
import { BaseLayoutLib, ErrorStateLib } from "lana-ui";

export const metadata: Metadata = { robots: { index: false } };

/** Adresse stable d'une intervention : mène au débat où elle a été prononcée. */
export default async function InterventionPage({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
    const { id } = await params;
    let debat;
    try {
        debat = await debatsGateway.findInterventionDebat(id);
    } catch (error) {
        console.error(error);
        return <BaseLayoutLib><ErrorStateLib /></BaseLayoutLib>;
    }
    if (!debat) notFound();
    redirect(`/debats/seance/${debat.legislature}/${encodeURIComponent(debat.id)}`);
}
