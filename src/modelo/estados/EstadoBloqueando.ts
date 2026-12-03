import { EstadoPersonaje } from './EstadoPersonaje';
import type { ComandoLuchador } from '../combate/ComandoLuchador';
import { EstadoQuieto } from './EstadoQuieto';

/** Estado State: el personaje se cubre y recibe solo el 20% del daño. */
export class EstadoBloqueando extends EstadoPersonaje {
  obtenerNombre(): string {
    return 'bloqueando';
  }

  entrar(): void {
    this.personaje.mover(0);
  }

  manejarEntrada(comando: ComandoLuchador): void {
    if (!comando.bloquear) {
      this.personaje.cambiarEstado(new EstadoQuieto(this.personaje));
    }
  }

  permiteGirar(): boolean {
    return true;
  }

  esBloqueo(): boolean {
    return true;
  }
}
