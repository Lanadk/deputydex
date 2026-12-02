/**
 * Dans le `default` d'un switch sur une union : ne compile que si tous les cas sont traités.
 * Un cas ajouté à l'union sans être traité devient une erreur `tsc`, pas un rendu vide.
 */
export function assertNever(value: never): never {
    throw new Error(`Cas non traité : ${JSON.stringify(value)}`);
}
