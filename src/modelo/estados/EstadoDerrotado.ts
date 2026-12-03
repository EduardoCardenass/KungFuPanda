import { EstadoPersonaje } from './EstadoPersonaje';
import type { ComandoLuchador } from '../combate/ComandoLuchador';

/** Estado State: el personaje quedó K.O. */
export class EstadoDerrotado extends EstadoPersonaje {
  obtenerNombre(): string {
    return 'derrotado';
  }

  entrar(): void {
    this.personaje.mover(0);
  }

  manejarEntrada(_comando: ComandoLuchador): void {
    // Sin respuesta: está fuera de combate.
  }
}
