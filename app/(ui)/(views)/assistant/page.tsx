import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ASSISTANT_NAME } from "@/app/_shared/assistant/assistant-name";
import { isAssistantEnabled } from "@/app/_shared/assistant/assistant.config";
import AssistantPageClient from "@/app/(ui)/components/assistant/assistant-page-client";

export const metadata: Metadata = {
    title: ASSISTANT_NAME,
    description: "L'assistante IA de Députédex répond aux questions sur l'Assemblée nationale.",
    robots: { index: false, follow: false },
};

export default async function AssistantPage({ searchParams }: Readonly<{ searchParams: Promise<{ q?: string | string[] }> }>) {
    if (!isAssistantEnabled()) notFound();
    const { q } = await searchParams;
    return <AssistantPageClient initialQuestion={typeof q === "string" ? q.trim() : undefined} />;
}
