import { EstadoPersonaje } from './EstadoPersonaje';
import type { Personaje } from '../Personaje';
import type { ComandoLuchador } from '../combate/ComandoLuchador';
import { TipoAtaque } from '../enums/TipoAtaque';
import { EstadoAtacando } from './EstadoAtacando';
import { EstadoQuieto } from './EstadoQuieto';

/** Estado State: el personaje está en el aire (puede golpear en el aire). */
export class EstadoSaltando extends EstadoPersonaje {
  constructor(personaje: Personaje, private readonly impulsar: boolean) {
    super(personaje);
  }

  obtenerNombre(): string {
    return 'saltando';
  }

  entrar(): void {
    if (this.impulsar) this.personaje.saltar();
  }

  manejarEntrada(comando: ComandoLuchador): void {
    if (comando.puno) {
      this.personaje.cambiarEstado(new EstadoAtacando(this.personaje, TipoAtaque.PUNO));
      return;
    }
    if (comando.patada) {
      this.personaje.cambiarEstado(new EstadoAtacando(this.personaje, TipoAtaque.PATADA));
      return;
    }
    this.personaje.mover(comando.direccion * 0.85);
  }

  actualizar(dt: number): void {
    super.actualizar(dt);
    if (this.tiempo > 0.1 && this.personaje.estaEnSuelo()) {
      this.personaje.cambiarEstado(new EstadoQuieto(this.personaje));
    }
  }
}
