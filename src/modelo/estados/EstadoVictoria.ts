import { EstadoPersonaje } from './EstadoPersonaje';
import type { ComandoLuchador } from '../combate/ComandoLuchador';

/** Estado State: el personaje celebra haber ganado la ronda. */
export class EstadoVictoria extends EstadoPersonaje {
  obtenerNombre(): string {
    return 'victoria';
  }

  entrar(): void {
    this.personaje.mover(0);
  }

  manejarEntrada(_comando: ComandoLuchador): void {
    // Celebrando: no acepta órdenes.
  }
}
