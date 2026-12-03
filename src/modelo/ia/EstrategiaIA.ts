import type { Personaje } from '../Personaje';
import type { ComandoLuchador } from '../combate/ComandoLuchador';

/**
 * INTERFAZ del patrón STRATEGY.
 * Cada dificultad (fácil, media, difícil) es una forma distinta de decidir qué hacer.
 */
export interface EstrategiaIA {
  decidir(propio: Personaje, objetivo: Personaje, dt: number): ComandoLuchador;
}
