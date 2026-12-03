import { Personaje } from './Personaje';
import { Combatiente } from './interfaces/Combatiente';
import { DefinicionPersonaje } from './datos/DefinicionPersonaje';
import { NivelDificultad } from './enums/NivelDificultad';
import { TipoAtaque } from './enums/TipoAtaque';
import { ComandoLuchador } from './combate/ComandoLuchador';
import { EstrategiaIA } from './ia/EstrategiaIA';
import { EventoPersonaje } from './eventos/EventoPersonaje';
import { TipoEventoPersonaje } from './enums/TipoEventoPersonaje';

/**
 * Luchador controlado por la máquina en el modo historia (diagrama de clases).
 * Decide qué hacer con una EstrategiaIA (patrón Strategy) según su dificultad.
 */
export class Enemigo extends Personaje {
  private dificultad: NivelDificultad;
  private recompensaMonedas: number;
  private estrategia: EstrategiaIA;
  private enfriamientoEspecial = 4;

  constructor(
    definicion: DefinicionPersonaje,
    dificultad: NivelDificultad,
    estrategia: EstrategiaIA,
    recompensaMonedas: number,
  ) {
    super(definicion, Enemigo.multiplicadorSalud(dificultad), Enemigo.multiplicadorFuerza(dificultad));
    this.dificultad = dificultad;
    this.estrategia = estrategia;
    this.recompensaMonedas = recompensaMonedas;
  }

  private static multiplicadorSalud(dificultad: NivelDificultad): number {
    switch (dificultad) {
      case NivelDificultad.FACIL: return 0.8;
      case NivelDificultad.MEDIO: return 1;
      case NivelDificultad.DIFICIL: return 1.1;
      case NivelDificultad.JEFE: return 1.35;
    }
  }

  private static multiplicadorFuerza(dificultad: NivelDificultad): number {
    switch (dificultad) {
      case NivelDificultad.FACIL: return 0.7;
      case NivelDificultad.MEDIO: return 0.9;
      case NivelDificultad.DIFICIL: return 1;
      case NivelDificultad.JEFE: return 1.1;
    }
  }

  ejecutarAtaqueEspecial(objetivo: Combatiente): void {
    objetivo.recibirDano(this.calcularDano(this.obtenerAtaque(TipoAtaque.ESPECIAL)));
  }

  puedeUsarEspecial(): boolean {
    return this.enfriamientoEspecial <= 0;
  }

  obtenerCargaEspecial(): number {
    return 1 - Math.max(0, this.enfriamientoEspecial) / this.duracionEnfriamiento();
  }

  /** Pide a su estrategia (Strategy) el comando para este frame. */
  decidirAccion(objetivo: Personaje, dt: number): ComandoLuchador {
    return this.estrategia.decidir(this, objetivo, dt);
  }

  actualizar(dt: number): void {
    super.actualizar(dt);
    this.enfriamientoEspecial -= dt;
  }

  protected alIniciarAtaque(tipo: TipoAtaque): void {
    if (tipo === TipoAtaque.ESPECIAL) {
      this.enfriamientoEspecial = this.duracionEnfriamiento();
      this.eventos.emitir(new EventoPersonaje(TipoEventoPersonaje.ESPECIAL, this));
    }
  }

  private duracionEnfriamiento(): number {
    return this.dificultad === NivelDificultad.JEFE ? 6 : 9;
  }

  obtenerDificultad(): NivelDificultad {
    return this.dificultad;
  }

  obtenerRecompensa(): number {
    return this.recompensaMonedas;
  }
}
