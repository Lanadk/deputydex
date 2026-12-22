/**
 * Résumé textuel de la fiche, rendu côté serveur : les sections de la fiche se chargent côté client,
 * ce texte est ce que les moteurs de recherche et les lecteurs d'écran trouvent dans le HTML initial.
 */
export function DeputeResume({ name, paragraphs }: { name: string; paragraphs: string[] }) {
    if (paragraphs.length === 0) return null;
    return (
        <section aria-labelledby="depute-resume-titre" className="mx-auto max-w-screen-2xl px-4 pb-10 sm:px-6 lg:px-8">
            <h2 id="depute-resume-titre" className="text-sm font-bold uppercase tracking-wide">
                Résumé de la fiche de {name}
            </h2>
            <div className="mt-2 flex max-w-prose flex-col gap-3 text-sm leading-relaxed text-card-muted">
                {paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                ))}
            </div>
        </section>
    );
}
