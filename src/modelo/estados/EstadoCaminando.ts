import { EstadoPersonaje } from './EstadoPersonaje';
import type { ComandoLuchador } from '../combate/ComandoLuchador';
import { GestorTransiciones } from './GestorTransiciones';
import { EstadoQuieto } from './EstadoQuieto';

/** Estado State: el personaje camina hacia adelante o hacia atrás. */
export class EstadoCaminando extends EstadoPersonaje {
  obtenerNombre(): string {
    return 'caminando';
  }

  manejarEntrada(comando: ComandoLuchador): void {
    if (GestorTransiciones.procesarAccionesEnSuelo(this.personaje, comando)) return;
    if (comando.direccion === 0) {
      this.personaje.cambiarEstado(new EstadoQuieto(this.personaje));
    } else {
      this.personaje.mover(comando.direccion);
    }
  }

  permiteGirar(): boolean {
    return true;
  }
}
