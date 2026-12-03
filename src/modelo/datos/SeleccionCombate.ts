import { NivelDificultad } from '../enums/NivelDificultad';

/** Lo que se eligió en la pantalla de selección antes de un combate local. */
export class SeleccionCombate {
  idJugador1: number | null = null;
  idJugador2: number | null = null;
  idEscenario = 1;
  /** null = el Jugador 2 es humano; si no, es la CPU con esa dificultad. */
  dificultadCpu: NivelDificultad | null = null;

  estaCompleta(): boolean {
    return this.idJugador1 !== null && this.idJugador2 !== null;
  }
}
