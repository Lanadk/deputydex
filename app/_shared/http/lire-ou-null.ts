/** Lecture côté serveur dont l'échec ne doit pas faire tomber la page : `null`, et l'erreur dans les logs. */
export async function lireOuNull<T>(lecture: () => Promise<T>): Promise<T | null> {
    try {
        return await lecture();
    } catch (error) {
        console.error(error);
        return null;
    }
}
