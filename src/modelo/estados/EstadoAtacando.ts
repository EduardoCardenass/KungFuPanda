import { EstadoPersonaje } from './EstadoPersonaje';
import type { Personaje } from '../Personaje';
import type { ComandoLuchador } from '../combate/ComandoLuchador';
import type { Ataque } from '../combate/Ataque';
import { TipoAtaque } from '../enums/TipoAtaque';
import { GestorTransiciones } from './GestorTransiciones';

/** Estado State: el personaje ejecuta un puño, una patada o su ataque especial. */
export class EstadoAtacando extends EstadoPersonaje {
  private ataque: Ataque | null = null;

  constructor(personaje: Personaje, private readonly tipo: TipoAtaque) {
    super(personaje);
  }

  obtenerNombre(): string {
    return 'atacando';
  }

  entrar(): void {
    this.ataque = this.personaje.iniciarAtaque(this.tipo);
    if (this.personaje.estaEnSuelo()) this.personaje.mover(0);
  }

  salir(): void {
    this.personaje.terminarAtaque();
  }

  manejarEntrada(_comando: ComandoLuchador): void {
    // Mientras ataca no acepta otras órdenes.
  }

  actualizar(dt: number): void {
    super.actualizar(dt);
    if (this.ataque && this.tiempo >= this.ataque.duracionTotal()) {
      GestorTransiciones.volverAEstadoNeutro(this.personaje);
    }
  }

  obtenerAtaque(): Ataque | null {
    return this.ataque;
  }

  obtenerAtaqueActivo(): Ataque | null {
    return this.ataque && this.ataque.estaActivo(this.tiempo) ? this.ataque : null;
  }
}
