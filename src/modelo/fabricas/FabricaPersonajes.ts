import { PersonajeJugable } from '../PersonajeJugable';
import { Enemigo } from '../Enemigo';
import { NivelDificultad } from '../enums/NivelDificultad';
import { CatalogoPersonajes } from '../catalogos/CatalogoPersonajes';
import { EstrategiaIA } from '../ia/EstrategiaIA';
import { EstrategiaFacil } from '../ia/EstrategiaFacil';
import { EstrategiaMedia } from '../ia/EstrategiaMedia';
import { EstrategiaDificil } from '../ia/EstrategiaDificil';

/**
 * PATRÓN FACTORY.
 * Centraliza la creación de luchadores, enemigos y estrategias de IA:
 * quien la usa solo pasa un id y una dificultad, sin conocer las clases concretas.
 */
export class FabricaPersonajes {
  static crearJugable(id: number): PersonajeJugable {
    return new PersonajeJugable(CatalogoPersonajes.obtener(id));
  }

  static crearEnemigo(id: number, dificultad: NivelDificultad): Enemigo {
    return new Enemigo(
      CatalogoPersonajes.obtener(id),
      dificultad,
      FabricaPersonajes.crearEstrategia(dificultad),
      FabricaPersonajes.recompensaPara(dificultad),
    );
  }

  /** El jefe de capítulo siempre es nivel JEFE, pero su IA depende de la dificultad elegida. */
  static crearJefe(id: number, dificultadHistoria: NivelDificultad): Enemigo {
    const estrategia = dificultadHistoria === NivelDificultad.FACIL
      ? new EstrategiaMedia()
      : new EstrategiaDificil();
    return new Enemigo(CatalogoPersonajes.obtener(id), NivelDificultad.JEFE, estrategia,
      FabricaPersonajes.recompensaPara(NivelDificultad.JEFE));
  }

  static crearEstrategia(dificultad: NivelDificultad): EstrategiaIA {
    switch (dificultad) {
      case NivelDificultad.FACIL: return new EstrategiaFacil();
      case NivelDificultad.MEDIO: return new EstrategiaMedia();
      default: return new EstrategiaDificil();
    }
  }

  private static recompensaPara(dificultad: NivelDificultad): number {
    switch (dificultad) {
      case NivelDificultad.FACIL: return 15;
      case NivelDificultad.MEDIO: return 25;
      case NivelDificultad.DIFICIL: return 40;
      case NivelDificultad.JEFE: return 60;
    }
  }
}
