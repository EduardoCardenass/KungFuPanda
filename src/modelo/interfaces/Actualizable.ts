/** INTERFAZ: objetos que avanzan en el tiempo en cada frame del juego. */
export interface Actualizable {
  actualizar(dt: number): void;
}
