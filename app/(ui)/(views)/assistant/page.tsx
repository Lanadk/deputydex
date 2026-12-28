import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isAssistantEnabled } from "@/app/_shared/assistant/assistant.config";
import AssistantPageClient from "@/app/(ui)/components/assistant/assistant-page-client";

export const metadata: Metadata = {
    title: "Assistant IA",
    description: "Poser une question sur l'Assemblée nationale.",
    robots: { index: false, follow: false },
};

export default async function AssistantPage({ searchParams }: Readonly<{ searchParams: Promise<{ q?: string | string[] }> }>) {
    if (!isAssistantEnabled()) notFound();
    const { q } = await searchParams;
    return <AssistantPageClient initialQuestion={typeof q === "string" ? q.trim() : undefined} />;
}
