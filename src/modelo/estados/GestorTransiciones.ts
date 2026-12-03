import type { Personaje } from '../Personaje';
import type { ComandoLuchador } from '../combate/ComandoLuchador';
import { TipoAtaque } from '../enums/TipoAtaque';
import { EstadoAtacando } from './EstadoAtacando';
import { EstadoSaltando } from './EstadoSaltando';
import { EstadoBloqueando } from './EstadoBloqueando';
import { EstadoQuieto } from './EstadoQuieto';

/** Transiciones compartidas entre estados (evita repetir código en Quieto y Caminando). */
export class GestorTransiciones {
  /** Devuelve true si el comando provocó un cambio de estado. */
  static procesarAccionesEnSuelo(personaje: Personaje, comando: ComandoLuchador): boolean {
    if (comando.especial && personaje.puedeUsarEspecial()) {
      personaje.cambiarEstado(new EstadoAtacando(personaje, TipoAtaque.ESPECIAL));
      return true;
    }
    if (comando.puno) {
      personaje.cambiarEstado(new EstadoAtacando(personaje, TipoAtaque.PUNO));
      return true;
    }
    if (comando.patada) {
      personaje.cambiarEstado(new EstadoAtacando(personaje, TipoAtaque.PATADA));
      return true;
    }
    if (comando.saltar && personaje.estaEnSuelo()) {
      personaje.cambiarEstado(new EstadoSaltando(personaje, true));
      return true;
    }
    if (comando.bloquear) {
      personaje.cambiarEstado(new EstadoBloqueando(personaje));
      return true;
    }
    return false;
  }

  /** Vuelve al estado neutro adecuado según si el personaje está en el aire o no. */
  static volverAEstadoNeutro(personaje: Personaje): void {
    personaje.cambiarEstado(
      personaje.estaEnSuelo() ? new EstadoQuieto(personaje) : new EstadoSaltando(personaje, false),
    );
  }
}
