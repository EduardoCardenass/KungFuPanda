import { EstadoPersonaje } from './EstadoPersonaje';
import type { Personaje } from '../Personaje';
import type { ComandoLuchador } from '../combate/ComandoLuchador';
import { GestorTransiciones } from './GestorTransiciones';

/** Estado State: el personaje recibió un golpe y no puede actuar por un instante. */
export class EstadoAturdido extends EstadoPersonaje {
  constructor(personaje: Personaje, private readonly duracion: number) {
    super(personaje);
  }

  obtenerNombre(): string {
    return 'aturdido';
  }

  entrar(): void {
    this.personaje.mover(0);
  }

  manejarEntrada(_comando: ComandoLuchador): void {
    // Aturdido: ignora las órdenes.
  }

  actualizar(dt: number): void {
    super.actualizar(dt);
    if (this.tiempo >= this.duracion) {
      GestorTransiciones.volverAEstadoNeutro(this.personaje);
    }
  }
}
