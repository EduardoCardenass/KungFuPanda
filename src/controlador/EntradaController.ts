import { Configuracion } from '../modelo/datos/Configuracion';
import { ComandoLuchador } from '../modelo/combate/ComandoLuchador';
import { AccionJugador } from '../modelo/enums/AccionJugador';

/**
 * Lee el teclado y lo traduce a ComandoLuchador según los controles configurados.
 * Distingue entre teclas mantenidas (moverse, bloquear) y recién pulsadas (golpes, salto).
 */
export class EntradaController {
  private readonly mantenidas = new Set<string>();
  private readonly recienPulsadas = new Set<string>();
  private capturador: ((codigo: string) => void) | null = null;

  constructor(private readonly configuracion: Configuracion) {
    window.addEventListener('keydown', (evento) => this.alPulsar(evento));
    window.addEventListener('keyup', (evento) => this.mantenidas.delete(evento.code));
    window.addEventListener('blur', () => {
      this.mantenidas.clear();
      this.recienPulsadas.clear();
    });
  }

  private alPulsar(evento: KeyboardEvent): void {
    if (this.capturador) {
      evento.preventDefault();
      const capturador = this.capturador;
      this.capturador = null;
      capturador(evento.code);
      return;
    }
    const enCampoDeTexto = evento.target instanceof HTMLInputElement || evento.target instanceof HTMLSelectElement;
    if (enCampoDeTexto) return;
    if (!evento.repeat) this.recienPulsadas.add(evento.code);
    this.mantenidas.add(evento.code);
    if (this.esTeclaDeJuego(evento.code)) evento.preventDefault();
  }

  private esTeclaDeJuego(codigo: string): boolean {
    if (codigo === 'Space' || codigo.startsWith('Arrow')) return true;
    return [1, 2].some((j) => this.configuracion.obtenerMapeo(j).accionDe(codigo) !== undefined);
  }

  comandoJugador(jugador: number): ComandoLuchador {
    const mapeo = this.configuracion.obtenerMapeo(jugador);
    const mantenida = (accion: AccionJugador) => this.mantenidas.has(mapeo.obtenerCodigo(accion));
    const pulsada = (accion: AccionJugador) => this.recienPulsadas.has(mapeo.obtenerCodigo(accion));
    const comando = new ComandoLuchador();
    comando.direccion = (mantenida(AccionJugador.DERECHA) ? 1 : 0) - (mantenida(AccionJugador.IZQUIERDA) ? 1 : 0);
    comando.bloquear = mantenida(AccionJugador.BLOQUEAR);
    comando.saltar = pulsada(AccionJugador.SALTAR);
    comando.puno = pulsada(AccionJugador.PUNO);
    comando.patada = pulsada(AccionJugador.PATADA);
    comando.especial = pulsada(AccionJugador.ESPECIAL);
    return comando;
  }

  fuePulsada(codigo: string): boolean {
    return this.recienPulsadas.has(codigo);
  }

  /** La siguiente tecla que se pulse se entrega al callback (para reasignar controles). */
  capturarSiguienteTecla(callback: (codigo: string) => void): void {
    this.capturador = callback;
  }

  cancelarCaptura(): void {
    this.capturador = null;
  }

  /** Se llama al final de cada frame. */
  finFrame(): void {
    this.recienPulsadas.clear();
  }
}
