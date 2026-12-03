import { EstrategiaIA } from './EstrategiaIA';
import type { Personaje } from '../Personaje';
import { ComandoLuchador } from '../combate/ComandoLuchador';

/**
 * CLASE ABSTRACTA para las estrategias de IA.
 * Implementa el algoritmo general; cada subclase solo define sus parámetros
 * (tiempo de reacción y probabilidades), que es lo que cambia entre dificultades.
 */
export abstract class EstrategiaBase implements EstrategiaIA {
  private temporizador = 0;
  private direccionActual = 0;
  private bloqueando = false;

  protected abstract tiempoReaccion(): number;
  protected abstract probabilidadAtaque(): number;
  protected abstract probabilidadBloqueo(): number;
  protected abstract probabilidadSalto(): number;
  protected abstract probabilidadEspecial(): number;

  decidir(propio: Personaje, objetivo: Personaje, dt: number): ComandoLuchador {
    const comando = new ComandoLuchador();
    this.temporizador -= dt;

    const dx = objetivo.posicion.x - propio.posicion.x;
    const distancia = Math.abs(dx);
    const haciaObjetivo = Math.sign(dx) || 1;

    // Entre decisiones mantiene lo que estaba haciendo (moverse o cubrirse).
    if (this.temporizador > 0) {
      comando.direccion = this.direccionActual;
      comando.bloquear = this.bloqueando;
      return comando;
    }

    this.temporizador = this.tiempoReaccion() * (0.7 + Math.random() * 0.6);
    this.direccionActual = 0;
    this.bloqueando = false;

    if (objetivo.estaDerrotado()) return comando;

    if (objetivo.estaAtacando() && distancia < 2.4 && Math.random() < this.probabilidadBloqueo()) {
      this.bloqueando = true;
      comando.bloquear = true;
      return comando;
    }

    if (distancia <= 1.35) {
      if (propio.puedeUsarEspecial() && Math.random() < this.probabilidadEspecial()) {
        comando.especial = true;
      } else if (Math.random() < this.probabilidadAtaque()) {
        if (Math.random() < 0.55) comando.puno = true;
        else comando.patada = true;
      } else if (Math.random() < 0.35) {
        this.direccionActual = -haciaObjetivo;
      }
    } else if (distancia <= 2.0 && propio.puedeUsarEspecial() && Math.random() < this.probabilidadEspecial()) {
      comando.especial = true;
    } else {
      this.direccionActual = haciaObjetivo;
      if (Math.random() < this.probabilidadSalto()) comando.saltar = true;
    }

    comando.direccion = this.direccionActual;
    return comando;
  }
}
