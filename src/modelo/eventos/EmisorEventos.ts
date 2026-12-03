import { Observador } from '../interfaces/Observador';

/**
 * PATRÓN OBSERVER (sujeto).
 * Guarda una lista de observadores y les avisa cuando algo cambia.
 * Lo usan Personaje y ModoJuego para avisar al HUD sin conocerlo.
 */
export class EmisorEventos<T> {
  private observadores: Observador<T>[] = [];

  suscribir(observador: Observador<T>): void {
    if (!this.observadores.includes(observador)) {
      this.observadores.push(observador);
    }
  }

  desuscribir(observador: Observador<T>): void {
    this.observadores = this.observadores.filter((o) => o !== observador);
  }

  emitir(evento: T): void {
    for (const observador of [...this.observadores]) {
      observador.notificar(evento);
    }
  }

  limpiar(): void {
    this.observadores = [];
  }
}
