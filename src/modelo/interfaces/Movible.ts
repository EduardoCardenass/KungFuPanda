/**
 * INTERFAZ: todo lo que se puede desplazar por el escenario 2D.
 * La implementa la clase abstracta Personaje.
 */
export interface Movible {
  /** direccion: -1 izquierda, 0 quieto, 1 derecha (admite valores intermedios). */
  mover(direccion: number): void;
  saltar(): void;
}
