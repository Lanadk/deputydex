/**
 * Résumé textuel de la fiche, rendu côté serveur : les sections de la fiche se chargent côté client,
 * ce texte est ce que les moteurs de recherche et les lecteurs d'écran trouvent dans le HTML initial.
 */
export function DeputeResume({ name, phrases }: { name: string; phrases: string[] }) {
    if (phrases.length === 0) return null;
    return (
        <section aria-labelledby="depute-resume-titre" className="mx-auto max-w-screen-2xl px-4 pb-10 sm:px-6 lg:px-8">
            <h2 id="depute-resume-titre" className="text-sm font-bold uppercase tracking-wide">
                Résumé de la fiche de {name}
            </h2>
            <div className="mt-2 flex flex-col gap-1 text-sm text-card-muted">
                {phrases.map((phrase) => (
                    <p key={phrase}>{phrase}</p>
                ))}
            </div>
        </section>
    );
}
