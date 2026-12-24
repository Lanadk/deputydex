/** « 1 débat », « 1 155 débats ». */
export function compter(nombre: number, singulier: string, pluriel = `${singulier}s`): string {
    return `${nombre.toLocaleString("fr-FR")} ${nombre > 1 ? pluriel : singulier}`;
}
