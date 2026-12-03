import { EstadoPersonaje } from './EstadoPersonaje';
import type { ComandoLuchador } from '../combate/ComandoLuchador';
import { GestorTransiciones } from './GestorTransiciones';
import { EstadoCaminando } from './EstadoCaminando';

/** Estado State: el personaje está en guardia sin moverse. */
export class EstadoQuieto extends EstadoPersonaje {
  obtenerNombre(): string {
    return 'quieto';
  }

  entrar(): void {
    this.personaje.mover(0);
  }

  manejarEntrada(comando: ComandoLuchador): void {
    if (GestorTransiciones.procesarAccionesEnSuelo(this.personaje, comando)) return;
    if (comando.direccion !== 0) {
      this.personaje.cambiarEstado(new EstadoCaminando(this.personaje));
      this.personaje.mover(comando.direccion);
    }
  }

  permiteGirar(): boolean {
    return true;
  }
}
