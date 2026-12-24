/** La qualité imprimée au compte rendu désigne-t-elle un membre du Gouvernement ? */
export function estMembreDuGouvernement(qualite: string | null | undefined): boolean {
    return /ministre|garde des sceaux|secr[ée]taire d[’']État|porte-parole du Gouvernement/i.test(qualite ?? "");
}
