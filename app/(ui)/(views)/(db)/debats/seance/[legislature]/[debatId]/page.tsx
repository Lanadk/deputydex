import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BaseLayoutLib, ErrorStateLib } from "lana-ui";
import { debatsGateway } from "@/app/(ui)/gateways/debats/debats.gateway";
import { lireOuNull } from "@/app/_shared/http/lire-ou-null";
import { isErr } from "@/app/_shared/result-pattern/result";
import { DebatConversation } from "@/app/(ui)/components/debats/debat-conversation";
import type { PerimetreParole } from "@/app/(ui)/components/debats/prises-de-parole/prises-de-parole-panel";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import { parseLegislature } from "@/app/domains/legislatures/parse-legislature";

/** La parole dans ce débat, puis dans toute la séance ; rien si elle n'est pas encore calculée. */
async function lirePerimetres(legislature: number, debatId: string): Promise<PerimetreParole[]> {
    const parole = await lireOuNull(() => debatsGateway.findPrisesDeParoleSeance(legislature, debatId));
    if (!parole) return [];
    return [
        { id: "debat", label: "Ce débat", stats: parole.debat },
        { id: "seance", label: "Toute la séance", stats: parole.seance },
    ];
}

type Props = { params: Promise<{ legislature: string; debatId: string }> };

/** `undefined` : lecture impossible ; `null` : n'existe pas. */
const lireDebat = cache(async (legislature: number, debatId: string) => {
    try {
        return await debatsGateway.findDebat(legislature, debatId);
    } catch (error) {
        console.error(error);
        return undefined;
    }
});

async function lire(params: Props["params"]) {
    const { legislature, debatId } = await params;
    const numero = parseLegislature(legislature);
    if (isErr(numero)) notFound();
    return { debat: await lireDebat(numero.data, decodeURIComponent(debatId)), numero: numero.data, legislature, debatId };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { debat, legislature, debatId } = await lire(params);
    if (!debat) return {};
    const { titre, jour } = debat;
    return buildPageMetadata({
        title: titre ?? "Débat en séance publique",
        description: `Les prises de parole du débat en séance du ${formatJourLongFr(jour)}.`,
        path: `/debats/seance/${legislature}/${debatId}`,
    });
}

export default async function DebatPage({ params }: Props) {
    const { debat, numero, debatId } = await lire(params);
    if (debat === null) notFound();
    if (!debat) return <BaseLayoutLib><ErrorStateLib /></BaseLayoutLib>;
    const { titre, jour, paroles, dossiers } = debat;
    const perimetres = await lirePerimetres(numero, decodeURIComponent(debatId));

    return (
        <BaseLayoutLib>
            <article className="question-page">
                <DebatConversation
                    titre={titre ?? "Séance, hors ordre du jour"}
                    seance={`Séance du ${formatJourLongFr(jour)}`}
                    paroles={paroles}
                    perimetres={perimetres}
                    dossiers={dossiers}
                />
            </article>
        </BaseLayoutLib>
    );
}
