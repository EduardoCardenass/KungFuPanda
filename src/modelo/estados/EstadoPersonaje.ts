import type { Personaje } from '../Personaje';
import type { ComandoLuchador } from '../combate/ComandoLuchador';
import type { Ataque } from '../combate/Ataque';

/**
 * PATRÓN STATE (clase abstracta).
 * Cada estado decide cómo reacciona el personaje a los comandos del jugador o de la IA.
 * El Personaje delega en su estado actual en lugar de usar muchos if/else.
 */
export abstract class EstadoPersonaje {
  protected tiempo = 0;

  constructor(protected readonly personaje: Personaje) {}

  /** Nombre corto que usa la vista para escoger la animación. */
  abstract obtenerNombre(): string;

  abstract manejarEntrada(comando: ComandoLuchador): void;

  entrar(): void {}

  salir(): void {}

  actualizar(dt: number): void {
    this.tiempo += dt;
  }

  obtenerTiempo(): number {
    return this.tiempo;
  }

  /** Ataque cuya ventana de golpe está activa en este momento (si hay). */
  obtenerAtaqueActivo(): Ataque | null {
    return null;
  }

  permiteGirar(): boolean {
    return false;
  }

  esBloqueo(): boolean {
    return false;
  }
}
