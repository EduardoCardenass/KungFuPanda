/**
 * Ángulos del esqueleto de un luchador en un instante (mirando a la derecha).
 * Un ángulo 0 en una extremidad significa "colgando hacia abajo"; positivo = hacia adelante.
 * inclinacion y rotacionCuerpo son giros antihorarios (positivo = hacia atrás).
 */
export class Pose {
  brazoDelantero = 0.9;
  brazoTrasero = 0.6;
  piernaDelantera = 0.28;
  piernaTrasera = -0.22;
  inclinacion = 0;
  rotacionCuerpo = 0;
  agachado = 0;
  elevacion = 0;
  cargaEspecial = 0;
  destello = false;
}
