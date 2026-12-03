/**
 * INTERFAZ del patrón OBSERVER.
 * Quien implemente esta interfaz puede suscribirse a un EmisorEventos.
 */
export interface Observador<T> {
  notificar(evento: T): void;
}
