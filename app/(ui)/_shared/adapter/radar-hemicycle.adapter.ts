/**
 * Angle de départ d'un radar dont les N axes sont des groupes rangés de gauche
 * à droite : le cercle se lit comme un hémicycle, du premier en bas à gauche au
 * dernier en bas à droite.
 */
export const startAngleHemicycle = (nbAxes: number): number => 180 + 180 / Math.max(1, nbAxes);
