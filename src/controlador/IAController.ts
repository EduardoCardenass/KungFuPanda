import { Personaje } from '../modelo/Personaje';
import { Enemigo } from '../modelo/Enemigo';
import { ComandoLuchador } from '../modelo/combate/ComandoLuchador';
import { EstrategiaIA } from '../modelo/ia/EstrategiaIA';

/**
 * Decide los comandos de los luchadores que controla la máquina:
 * los Enemigo del modo historia usan su propia estrategia y el Jugador 2 CPU
 * del combate local usa la estrategia elegida en la selección.
 */
export class IAController {
  decidir(personaje: Personaje, objetivo: Personaje, dt: number, estrategia: EstrategiaIA | null): ComandoLuchador {
    if (personaje instanceof Enemigo) return personaje.decidirAccion(objetivo, dt);
    if (estrategia) return estrategia.decidir(personaje, objetivo, dt);
    return new ComandoLuchador();
  }
}
